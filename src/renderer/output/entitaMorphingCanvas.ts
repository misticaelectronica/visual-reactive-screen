import * as THREE from 'three'
import type { AppSettings, BandEnergies, VisualStatePayload } from '@shared/types'
import type { BrainRhythmState } from './brain/brainRhythm'
import type { BrainBioPerceptionState } from './brain/brainBioPerception'
import {
  ENTITA_CAMERA_Z,
  ENTITA_FOV_DEG,
  ENTITA_LATTICE_LOW,
  ENTITA_LATTICE_NORMAL,
  ENTITA_MAX_COUNT,
  createEntitaEngine,
  type EntitaEngine,
} from './entitaEngine'

// ENTITÀ — algoritmo di Morphing (PIANO-070). Disegno Three.js del motore
// puro `entitaEngine.ts`.
//
// Il corpo è il reticolo (nota §11): punti luminosi additivi, con nucleo e
// alone, la cui grandezza e luce seguono l'energia locale; la profondità li
// attenua (spazio profondo). I filamenti uniscono i vicini lungo le
// direttrici e gli anelli solo dove la maschera fissa dell'entità li accende
// (macchie, mai un wireframe uniforme), con intensità subordinata ai punti.
// Camera prospettica immobile (nota §7): si muovono le entità, mai il quadro.
// Fondo nero; come gli altri algoritmi la tela è in `screen` sopra il layer
// colore (precedente Dust Veil / Fluid Lattice).
// Costo (Check Costo): 2 × 2400 punti (2 × 988 in low power), due
// draw call, attributi riscritti per frame, nessuna texture; 60 fps (30 in
// low power), DPR ≤ 1,5 (1 in low power). In low power il reticolo è più
// rado ma i punti più grandi: stessa identità percettiva (nota §11).
// `preserveDrawingBuffer` resta acceso perché il legame di struttura dei
// passaggi (`morphingStructureBinding.ts`) legge questa tela.

const POINT_VERTEX = /* glsl */ `
  attribute float aLight;
  attribute vec3 aColor;
  uniform float uScale;
  uniform float uPointSize;
  varying vec3 vColor;
  varying float vLight;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float depth = max(0.5, -mv.z);
    float fade = clamp(1.0 - (depth - 9.0) / 24.0, 0.28, 1.0);
    vColor = aColor;
    vLight = aLight * fade;
    gl_PointSize = clamp(uPointSize * (0.55 + 0.6 * min(aLight, 1.6)) * uScale / depth, 1.0, 22.0);
    gl_Position = projectionMatrix * mv;
  }
`

const POINT_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vLight;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float d2 = dot(c, c) * 4.0;
    if (d2 > 1.0) discard;
    float core = exp(-d2 * 7.0);
    float halo = exp(-d2 * 2.2) * 0.3;
    float a = (core + halo) * clamp(vLight, 0.0, 1.8);
    vec3 col = mix(vColor, vec3(1.0), clamp((vLight - 0.75) * 0.55, 0.0, 0.5));
    gl_FragColor = vec4(col * a, 1.0);
  }
`

const LINE_VERTEX = /* glsl */ `
  attribute float aLight;
  attribute float aMask;
  attribute vec3 aColor;
  uniform float uGain;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    float depth = max(0.5, -mv.z);
    float fade = clamp(1.0 - (depth - 9.0) / 24.0, 0.25, 1.0);
    vColor = aColor;
    vAlpha = min(aLight, 1.2) * aMask * uGain * fade;
    gl_Position = projectionMatrix * mv;
  }
`

const LINE_FRAGMENT = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    gl_FragColor = vec4(vColor * vAlpha, 1.0);
  }
`

const MAX_BEAT_STEP = 0.5
const POINT_SIZE_NORMAL = 0.095

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0))
}

type Buffers = {
  geometryPoints: THREE.BufferGeometry
  geometryLines: THREE.BufferGeometry
  position: THREE.BufferAttribute
  light: THREE.BufferAttribute
  color: THREE.BufferAttribute
  mask: THREE.BufferAttribute
  segmentsPerBody: number
}

function createBuffers(rows: number, cols: number): Buffers {
  const perBody = rows * cols
  const total = perBody * ENTITA_MAX_COUNT
  const position = new THREE.BufferAttribute(new Float32Array(total * 3), 3)
  const light = new THREE.BufferAttribute(new Float32Array(total), 1)
  const color = new THREE.BufferAttribute(new Float32Array(total * 3), 3)
  const mask = new THREE.BufferAttribute(new Float32Array(total), 1)
  for (const attribute of [position, light, color, mask]) attribute.setUsage(THREE.DynamicDrawUsage)
  // Filamenti: lungo le direttrici (apice → bordo) e lungo gli anelli.
  const indices: number[] = []
  for (let slot = 0; slot < ENTITA_MAX_COUNT; slot += 1) {
    const base = slot * perBody
    for (let i = 0; i < rows; i += 1) {
      for (let j = 0; j < cols; j += 1) {
        const k = base + i * cols + j
        if (i < rows - 1) indices.push(k, k + cols)
        indices.push(k, base + i * cols + ((j + 1) % cols))
      }
    }
  }
  const segmentsPerBody = indices.length / 2 / ENTITA_MAX_COUNT
  const geometryPoints = new THREE.BufferGeometry()
  const geometryLines = new THREE.BufferGeometry()
  for (const geometry of [geometryPoints, geometryLines]) {
    geometry.setAttribute('position', position)
    geometry.setAttribute('aLight', light)
    geometry.setAttribute('aColor', color)
    geometry.setAttribute('aMask', mask)
    // Le entità vagano anche fuori dal campo: niente culling sul bounding box.
    geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)
  }
  geometryLines.setIndex(indices)
  return { geometryPoints, geometryLines, position, light, color, mask, segmentsPerBody }
}

export function createEntitaMorphingCanvas(
  container: HTMLElement,
  rhythmSource?: () => BrainRhythmState,
  bioPerceptionSource?: () => BrainBioPerceptionState,
) {
  let renderer: THREE.WebGLRenderer | null = null
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    })
  } catch (error) {
    console.warn('[entita] WebGL non disponibile', error)
  }
  const canvas = renderer?.domElement ?? document.createElement('canvas')
  canvas.className = 'morphing-layer'
  Object.assign(canvas.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    background: 'transparent',
    mixBlendMode: 'screen',
  })
  container.appendChild(canvas)
  renderer?.setClearColor(0x000000, 1)

  const scene = new THREE.Scene()
  const camera = new THREE.PerspectiveCamera(ENTITA_FOV_DEG, 16 / 9, 0.1, 100)
  camera.position.set(0, 0, ENTITA_CAMERA_Z)
  camera.lookAt(0, 0, 0)

  const pointMaterial = new THREE.ShaderMaterial({
    vertexShader: POINT_VERTEX,
    fragmentShader: POINT_FRAGMENT,
    uniforms: { uScale: { value: 540 }, uPointSize: { value: POINT_SIZE_NORMAL } },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const lineMaterial = new THREE.ShaderMaterial({
    vertexShader: LINE_VERTEX,
    fragmentShader: LINE_FRAGMENT,
    uniforms: { uGain: { value: 0.14 } },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })

  let buffers: Buffers | null = null
  let points: THREE.Points | null = null
  let lines: THREE.LineSegments | null = null
  let engine: EntitaEngine | null = null
  let engineLowPower: boolean | null = null
  let settings: AppSettings | null = null
  let bands: BandEnergies = { low: 0, lowMid: 0, mid: 0, high: 0 }
  let rafId = 0
  let lastRenderAt = 0
  let lastStepAt = 0
  let lastMusicalPosition = rhythmSource?.().musicalPosition ?? 0
  let width = 0
  let height = 0
  let pixelRatio = 0
  const seed = 1 + Math.floor(Math.random() * 100000)

  const rebuild = (lowPower: boolean) => {
    const lattice = lowPower ? ENTITA_LATTICE_LOW : ENTITA_LATTICE_NORMAL
    // Il motore riparte solo al cambio di densità, non a ogni frame.
    engine = createEntitaEngine({ lattice, seed, aspect: width > 0 && height > 0 ? width / height : 16 / 9 })
    engineLowPower = lowPower
    if (points) scene.remove(points)
    if (lines) scene.remove(lines)
    buffers?.geometryPoints.dispose()
    buffers?.geometryLines.dispose()
    buffers = createBuffers(lattice.rows, lattice.cols)
    points = new THREE.Points(buffers.geometryPoints, pointMaterial)
    lines = new THREE.LineSegments(buffers.geometryLines, lineMaterial)
    points.frustumCulled = false
    lines.frustumCulled = false
    scene.add(lines)
    scene.add(points)
    const density = (ENTITA_LATTICE_NORMAL.rows * ENTITA_LATTICE_NORMAL.cols) / (lattice.rows * lattice.cols)
    pointMaterial.uniforms.uPointSize.value = POINT_SIZE_NORMAL * Math.sqrt(density)
  }

  const resize = (lowPower: boolean) => {
    if (!renderer) return
    const nextWidth = Math.max(1, container.clientWidth || window.innerWidth)
    const nextHeight = Math.max(1, container.clientHeight || window.innerHeight)
    const nextRatio = Math.min(window.devicePixelRatio || 1, lowPower ? 1 : 1.5)
    if (nextWidth === width && nextHeight === height && nextRatio === pixelRatio) return
    width = nextWidth
    height = nextHeight
    pixelRatio = nextRatio
    renderer.setPixelRatio(pixelRatio)
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    const drawingHeight = height * pixelRatio
    pointMaterial.uniforms.uScale.value = drawingHeight / (2 * Math.tan((ENTITA_FOV_DEG * Math.PI) / 360))
  }

  const pack = (activeEngine: EntitaEngine, activeBuffers: Buffers) => {
    const perBody = activeEngine.pointsPerBody
    const positions = activeBuffers.position.array as Float32Array
    const light = activeBuffers.light.array as Float32Array
    const color = activeBuffers.color.array as Float32Array
    const mask = activeBuffers.mask.array as Float32Array
    const bodies = activeEngine.bodies
    bodies.forEach((body, slot) => {
      const offset = slot * perBody
      positions.set(body.positions, offset * 3)
      light.set(body.light, offset)
      color.set(body.color, offset * 3)
      mask.set(body.mask, offset)
    })
    activeBuffers.position.needsUpdate = true
    activeBuffers.light.needsUpdate = true
    activeBuffers.color.needsUpdate = true
    activeBuffers.mask.needsUpdate = true
    activeBuffers.geometryPoints.setDrawRange(0, bodies.length * perBody)
    activeBuffers.geometryLines.setDrawRange(0, bodies.length * activeBuffers.segmentsPerBody * 2)
  }

  const render = () => {
    rafId = requestAnimationFrame(render)
    if (!renderer || !settings) return
    const now = performance.now()
    const lowPower = settings.lowPowerMode === true
    const frameMs = lowPower ? 1000 / 30 : 1000 / 60
    if (now - lastRenderAt < frameMs - 1) return
    lastRenderAt = now
    resize(lowPower)
    if (!engine || engineLowPower !== lowPower) rebuild(lowPower)
    if (!engine || !buffers) return
    const dt = lastStepAt > 0 ? (now - lastStepAt) / 1000 : 0
    lastStepAt = now
    const rhythm = rhythmSource?.()
    const position = rhythm?.musicalPosition ?? lastMusicalPosition
    const musical = rhythm?.active === true
    const beatStep = musical ? Math.max(0, Math.min(MAX_BEAT_STEP, position - lastMusicalPosition)) : 0
    lastMusicalPosition = position
    const bio = bioPerceptionSource?.()
    const pressure = bio && bio.regime !== 'unresolved' ? bio.signals.perceptualPressure : null
    engine.step({
      dt,
      beatStep,
      musicalPosition: position,
      musical,
      beat: rhythm?.beat === true,
      bands,
      pressure,
      profile: settings.motionProfile,
      aspect: width / Math.max(1, height),
    })
    pack(engine, buffers)
    renderer.render(scene, camera)
  }
  rafId = requestAnimationFrame(render)

  return {
    setOpacity(opacity: number) {
      canvas.style.opacity = String(clamp01(opacity))
    },
    updateState(payload: VisualStatePayload) {
      if (payload.settings) settings = payload.settings
      if (payload.bandEnergies) bands = payload.bandEnergies
    },
    destroy() {
      cancelAnimationFrame(rafId)
      if (points) scene.remove(points)
      if (lines) scene.remove(lines)
      buffers?.geometryPoints.dispose()
      buffers?.geometryLines.dispose()
      pointMaterial.dispose()
      lineMaterial.dispose()
      renderer?.dispose()
      renderer?.forceContextLoss()
      canvas.remove()
      renderer = null
      engine = null
      buffers = null
      points = null
      lines = null
    },
  }
}
