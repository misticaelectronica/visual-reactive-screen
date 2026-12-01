import * as THREE from 'three'
import type { AppSettings, BandEnergies, VisualStatePayload } from '@shared/types'
import type { BrainRhythmState } from './brain/brainRhythm'
import type { BrainBioPerceptionState } from './brain/brainBioPerception'
import {
  ONDE_HISTORY_SIZE,
  ONDE_HISTORY_SPAN,
  createOndeEngine,
  type OndeEngine,
  type OndeVariantId,
} from './ondeGravitazionaliEngine'

// VIAGGIO NELLE ONDE GRAVITAZIONALI — algoritmo di Morphing (PIANO-071).
// Disegno Three.js del motore puro `ondeGravitazionaliEngine.ts`.
//
// Rappresentazione scelta dall'Ingegneria (nota §9): una sola superficie di
// rivoluzione, traslucida e additiva, vista dall'interno. L'osservatore sta
// dentro l'imboccatura vicina; la superficie si stringe nella strozzatura al
// centro dello schermo e si riapre nell'imboccatura lontana, che si vede
// attraverso la strozzatura. La geometria si calcola nel vertex shader dallo
// stato del motore (nessun attributo riscritto per frame): profilo, onde,
// increspatura, torsione speculare, flessione dell'asse, slittamento e la
// respirazione propagata (texture di storia 64×1). Nel fragment shader la
// stessa fase d'onda dà le creste (con archi), i flussi di luce lungo l'asse,
// la nebbia luminosa e l'onda del battito: la luce sta dentro il campo, non sui
// contorni. Le creste si allargano dove diventerebbero più fini di un pixel
// e sfumano nella loro media dove si addensano (strozzatura): niente linee
// secche, niente aliasing.
// Camera prospettica immobile all'origine (nota §2): non cambia mai
// posizione, orientamento o apertura; solo il rapporto d'aspetto al resize.
// Colore: segue i colori dinamici e le impostazioni di alto livello
// (disposizione del Capo Supremo 2026-11-28, che supera la monocromia fredda
// fissa della nota §8): base → intenso → picco con l'intensità della luce, le
// due ali tendono lievemente all'uno o all'altro. Nessun ciclo cromatico
// proprio; i cambi di colore sono inseguiti, mai a scatto.
// Disposizione laterale (`side`, sesta configurazione dalla foto): asse
// orizzontale davanti all'osservatore; il passaggio fra le due disposizioni
// è una metamorfosi dei vertici, non una rotazione rigida del quadro.
// Costo (Check Costo): una mesh 240×144 (140×84 in low power), un fondo a
// schermo intero, 420 punti di pulviscolo (180 in low power), una texture
// 64×1 aggiornata per frame; 60 fps (30 in low power), DPR ≤ 1,5 (1 in low
// power). `preserveDrawingBuffer` resta acceso perché il legame di struttura
// dei passaggi (`morphingStructureBinding.ts`) legge questa tela.

const FOV_DEG = 62
/** Inclinazione fissa dell'asse (pendenza verticale per unità di profondità). */
const AXIS_PITCH = 0.11
/** Disposizione laterale: semilunghezza dell'asse e distanza della strozzatura. */
const LATERAL_LENGTH = 9
const LATERAL_DISTANCE = 13
/** Quanto le ali laterali piegano verso l'osservatore. */
const LATERAL_FORWARD = 1.15

const FIELD_GLSL = /* glsl */ `
  uniform sampler2D uHistory;
  uniform float uHistShift;
  uniform float uLagSpan;
  uniform float uThroat;
  uniform float uMouth;
  uniform float uFarOpen;
  uniform float uProfileExp;
  uniform float uRings;
  uniform float uRingQ;
  uniform float uEllip;
  uniform float uWing;
  uniform float uTwist;
  uniform float uBend;
  uniform float uBendPhase;
  uniform float uSlip;
  uniform float uSlipPhase;
  uniform float uDepth;
  uniform float uRipple;
  uniform float uPhase;
  uniform float uSide;

  const float HIST_N = ${ONDE_HISTORY_SIZE.toFixed(1)};
  const float AXIS_PITCH = ${AXIS_PITCH.toFixed(3)};
  const float LATERAL_LENGTH = ${LATERAL_LENGTH.toFixed(2)};
  const float LATERAL_DISTANCE = ${LATERAL_DISTANCE.toFixed(2)};
  const float LATERAL_FORWARD = ${LATERAL_FORWARD.toFixed(2)};

  vec2 fieldHistory(float au) {
    // au * lag / span campioni nel passato, corretti della frazione già trascorsa.
    float k = au * uLagSpan * (HIST_N - 1.0) + uHistShift;
    float x = clamp((k + 0.5) / HIST_N, 0.5 / HIST_N, 1.0 - 0.5 / HIST_N);
    return texture2D(uHistory, vec2(x, 0.5)).rg;
  }

  // Stessa formula di ondeBreathEnvelope (motore): nulla sull'imboccatura vicina.
  float breathEnvelope(float au) {
    return exp(-au * 2.0) * (1.0 - smoothstep(0.55, 0.92, au));
  }

  float ringCoord(float u) {
    return sign(u) * pow(abs(u), uRingQ) * uRings * 0.5;
  }

  vec3 fieldPoint(float u, float th, float radial, out vec2 hist) {
    float au = abs(u);
    hist = fieldHistory(au);
    float env = breathEnvelope(au);
    float farSide = smoothstep(-0.15, 0.15, u);
    float mouth = mix(uMouth, uMouth * uFarOpen, farSide);
    float r = uThroat + (mouth - uThroat) * pow(au, uProfileExp);
    // Respirazione propagata: contrazione dal centro verso le ali.
    r *= 1.0 - 0.55 * hist.r * env;
    // Onda della superficie: la cresta è anche increspatura (campo unico).
    float p = ringCoord(u) + uPhase;
    float calm = 1.0 - smoothstep(0.5, 0.9, au);
    r *= 1.0 + uRipple * (1.0 - 0.7 * uSide) * cos(6.2831853 * p) * calm;
    float t = th + uTwist * u;
    r *= 1.0 + uSlip * cos(2.0 * t + uSlipPhase + 2.5 * u) * calm;
    r *= radial;
    float c = cos(t);
    float s = sin(t);
    float x = r * uEllip * (c + uWing * c * abs(c));
    float y = r * s;
    float bendW = (1.0 - au * au) * (1.0 - au);
    vec2 bend = uBend * bendW * vec2(cos(uBendPhase), 0.6 * sin(uBendPhase));
    float z = 0.6 - uDepth * (u + 1.0) * 0.5;
    // Asse lievemente inclinato in verticale attorno alla strozzatura (fisso):
    // le onde si leggono come ellissi e la simmetria destra/sinistra resta.
    float zThroat = 0.6 - uDepth * 0.5;
    y += (z - zThroat) * AXIS_PITCH;
    vec3 axial = vec3(x + bend.x, y + bend.y, z);
    if (uSide < 0.001) return axial;
    // Disposizione laterale (foto): asse orizzontale davanti all'osservatore,
    // strozzatura al centro dello schermo, imbuti verso sinistra e destra.
    // Le due ali piegano verso l'osservatore (a V): si guarda dentro gli
    // imbuti, gli anelli sono ellissi annidate che convergono al centro.
    float sg = u / (au + 0.04);
    vec3 wingDir = normalize(vec3(sg, 0.0, LATERAL_FORWARD));
    vec3 across = normalize(vec3(-LATERAL_FORWARD, 0.0, sg + 0.0001 * sign(sg + 0.5)));
    vec3 centre = vec3(0.0, 0.0, -LATERAL_DISTANCE) + au * LATERAL_LENGTH * wingDir;
    vec3 lateral = centre + r * (s * vec3(0.0, 1.0, 0.0) + c * across) + vec3(bend * 0.5, 0.0);
    // Metamorfosi continua fra le due disposizioni (mai una rotazione rigida).
    return mix(axial, lateral, uSide);
  }
`

const SURFACE_VERTEX = /* glsl */ `
  ${FIELD_GLSL}
  varying float vU;
  varying float vTheta;
  varying float vDepth;
  varying float vPulse;
  void main() {
    float u = position.x;
    float th = position.y;
    vec2 hist;
    vec3 p = fieldPoint(u, th, 1.0, hist);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    vU = u;
    vTheta = th + uTwist * u;
    vDepth = -mv.z;
    // Onda del battito: parte dal centro e si spegne verso le ali.
    vPulse = hist.g * exp(-abs(u) * 1.6);
    gl_Position = projectionMatrix * mv;
  }
`

const SURFACE_FRAGMENT = /* glsl */ `
  uniform float uRings;
  uniform float uRingQ;
  uniform float uPhase;
  uniform float uRingWidth;
  uniform float uThickness;
  uniform float uDefinition;
  uniform float uShear;
  uniform float uSlipPhase;
  uniform float uArc;
  uniform float uArcPhase;
  uniform float uLines;
  uniform float uLineCount;
  uniform float uFlow;
  uniform float uHaze;
  uniform float uSparkle;
  uniform float uSparkleStep;
  uniform float uBright;
  uniform float uFarTint;
  uniform float uNearTint;
  uniform float uSide;
  uniform vec3 uColorBase;
  uniform vec3 uColorHot;
  uniform vec3 uColorPeak;
  uniform float uDepth;
  varying float vU;
  varying float vTheta;
  varying float vDepth;
  varying float vPulse;

  float hash11(float n) { return fract(sin(n * 127.1 + 11.7) * 43758.5453); }

  float ringCoord(float u) {
    return sign(u) * pow(abs(u), uRingQ) * uRings * 0.5;
  }

  void main() {
    float p = ringCoord(vU) + uPhase + uShear * sin(vTheta + uSlipPhase);
    float fw = fwidth(p);
    float d = abs(fract(p + 0.5) - 0.5);
    float w0 = uRingWidth * uThickness * (1.0 - 0.35 * uDefinition);
    float w = max(w0, fw * 0.8);
    float core = exp(-(d * d) / (w * w)) * (w0 / w) * (0.6 + 0.4 * uDefinition);
    float halo = exp(-d / (w * 4.5)) * 0.42 * (1.0 - 0.4 * uDefinition);
    float ring = core + halo;
    // Dove le onde si addensano sotto il pixel resta la loro media (luce diffusa).
    float mean = min(0.8, 1.77 * w0 * 0.8 + 0.42 * 2.0 * 4.5 * w0);
    ring = mix(mean, ring, 1.0 - smoothstep(0.16, 0.5, fw));
    // Archi: ogni onda ha il proprio punto di maggiore luce, che viaggia con lei.
    float n = floor(p + 0.5);
    float hn = hash11(mod(n, 64.0));
    float arcNoise = 0.5 + 0.5 * (0.6 * cos(2.0 * vTheta + hn * 6.2831853 + uArcPhase)
      + 0.4 * cos(3.0 * vTheta + hn * 12.566 - uArcPhase * 1.3));
    float arc = mix(1.0, 0.12 + 0.88 * arcNoise, uArc);
    // Flussi di luce lungo l'asse: la luce scivola dentro la struttura.
    float a = vTheta * uLineCount / 6.2831853;
    float fa = fwidth(a);
    float dl = abs(fract(a + 0.5) - 0.5);
    // Nella disposizione laterale i flussi sono larghi ventagli continui (foto).
    float wl0 = mix(0.13, 0.22, uSide);
    float wl = max(wl0, fa * 0.8);
    float line = exp(-(dl * dl) / (wl * wl)) * (wl0 / wl) * (1.0 - smoothstep(0.25, 0.6, fa));
    float k = mod(floor(a + 0.5), uLineCount);
    float hk = hash11(k + 7.0);
    float packet = pow(0.5 + 0.5 * cos(6.2831853 * (vU * 2.5 - uFlow + hk)), 6.0);
    // Nessun raggio fisso: la linea esiste solo dove passa la luce.
    line *= uLines * (mix(0.03, 0.4, uSide) + mix(0.97, 0.6, uSide) * packet) * 0.5;
    // Scintillio sulle creste (high), a ottavi di battito.
    float spark = 0.0;
    if (uSparkle > 0.001) {
      float cell = floor(vTheta * 9.0);
      float g = hash11(n * 3.1 + cell * 17.0 + uSparkleStep * 0.37);
      spark = step(0.965, g) * core * uSparkle * 1.6;
    }
    float crest = 0.5 + 0.5 * cos(6.2831853 * p);
    float fill = uHaze * (0.07 + 0.13 * crest * crest) * (0.6 + 0.4 * arcNoise);
    float I = ring * arc * (0.9 + vPulse * 1.4) + line + fill + vPulse * 0.22 + spark;
    // Profondità: le ali lontane si spengono nel blu, vicino alla camera si sfuma.
    float fog = exp(-max(0.0, vDepth - 8.0) / (uDepth * 1.1));
    float near = mix(smoothstep(0.8, 5.5, vDepth), smoothstep(0.3, 2.0, vDepth), uSide);
    I *= fog * near * uBright;
    // Colori dalle impostazioni (base, intenso, picco): l'intensità sceglie
    // la tinta, nessun ciclo cromatico proprio.
    vec3 col = mix(uColorBase * 0.45, uColorBase, smoothstep(0.0, 0.35, I));
    col = mix(col, uColorHot, smoothstep(0.35, 0.95, I));
    col = mix(col, mix(uColorPeak, vec3(1.0), 0.25), smoothstep(0.95, 1.9, I));
    col = mix(col, uColorHot, uFarTint * smoothstep(0.0, 0.8, vU) * 0.6);
    col = mix(col, uColorBase, uNearTint * smoothstep(0.0, -0.8, vU) * 0.5);
    gl_FragColor = vec4(col * I * 0.62, 1.0);
  }
`

const DUST_VERTEX = /* glsl */ `
  ${FIELD_GLSL}
  attribute vec4 aDust;
  uniform float uDustPhase;
  uniform float uPixel;
  varying float vAlpha;
  void main() {
    float s = fract(aDust.x - uDustPhase);
    float u = s * 2.0 - 1.0;
    vec2 hist;
    vec3 p = fieldPoint(u, aDust.y, aDust.z, hist);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float depth = max(0.3, -mv.z);
    vAlpha = smoothstep(0.0, 0.12, s) * (1.0 - smoothstep(0.85, 1.0, s)) * smoothstep(0.5, 3.0, depth) * (0.4 + 0.6 * aDust.w);
    gl_PointSize = clamp(uPixel * (0.6 + aDust.w) * 4.0 / depth, 1.0, 3.0);
    gl_Position = projectionMatrix * mv;
  }
`

const DUST_FRAGMENT = /* glsl */ `
  uniform float uBright;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float a = exp(-dot(c, c) * 10.0) * vAlpha * uBright * 0.28;
    gl_FragColor = vec4(vec3(0.55, 0.8, 1.0) * a, 1.0);
  }
`

const BACKGROUND_VERTEX = /* glsl */ `
  varying vec2 vScreen;
  void main() {
    vScreen = position.xy;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const BACKGROUND_FRAGMENT = /* glsl */ `
  uniform vec2 uCenter;
  uniform float uAspect;
  uniform float uGlow;
  uniform vec3 uColorBase;
  varying vec2 vScreen;
  void main() {
    vec2 d = (vScreen - uCenter) * vec2(uAspect, 1.0);
    float r = length(d);
    float glow = exp(-r * 3.2) * uGlow;
    vec3 col = vec3(0.004, 0.006, 0.012) + uColorBase * 0.2 * glow;
    gl_FragColor = vec4(col, 1.0);
  }
`

const MAX_BEAT_STEP = 0.5

type RGB = [number, number, number]
const FALLBACK_BASE: RGB = [0.1, 0.38, 1.0]
const FALLBACK_HOT: RGB = [0.36, 0.82, 1.0]
const FALLBACK_PEAK: RGB = [0.86, 0.95, 1.0]

function hexToRgb(hex: string | undefined, fallback: RGB): RGB {
  const match = /^#?([0-9a-f]{6})$/i.exec((hex ?? '').trim())
  if (!match) return fallback
  const value = parseInt(match[1], 16)
  return [((value >> 16) & 255) / 255, ((value >> 8) & 255) / 255, (value & 255) / 255]
}

type Mesh = { geometry: THREE.BufferGeometry; mesh: THREE.Mesh }
type Dust = { geometry: THREE.BufferGeometry; points: THREE.Points }

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0))
}

/** Griglia (u, θ): u lungo l'asse in [-1, 1], θ attorno all'asse; θ = 2π duplicato. */
function createSurfaceGeometry(segmentsU: number, segmentsTheta: number): THREE.BufferGeometry {
  const columns = segmentsTheta + 1
  const positions = new Float32Array((segmentsU + 1) * columns * 3)
  let offset = 0
  for (let i = 0; i <= segmentsU; i += 1) {
    const u = -1 + (2 * i) / segmentsU
    for (let j = 0; j <= segmentsTheta; j += 1) {
      positions[offset] = u
      positions[offset + 1] = (Math.PI * 2 * j) / segmentsTheta
      positions[offset + 2] = 0
      offset += 3
    }
  }
  const indices: number[] = []
  for (let i = 0; i < segmentsU; i += 1) {
    for (let j = 0; j < segmentsTheta; j += 1) {
      const a = i * columns + j
      const b = a + columns
      indices.push(a, b, a + 1, a + 1, b, b + 1)
    }
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setIndex(indices)
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)
  return geometry
}

function createDustGeometry(count: number, random: () => number): THREE.BufferGeometry {
  const dust = new Float32Array(count * 4)
  const positions = new Float32Array(count * 3)
  for (let index = 0; index < count; index += 1) {
    dust[index * 4] = random()
    dust[index * 4 + 1] = random() * Math.PI * 2
    dust[index * 4 + 2] = 0.25 + random() * 0.7
    dust[index * 4 + 3] = random()
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
  geometry.setAttribute('aDust', new THREE.BufferAttribute(dust, 4))
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6)
  return geometry
}

export function createOndeGravitazionaliMorphingCanvas(
  container: HTMLElement,
  rhythmSource?: () => BrainRhythmState,
  bioPerceptionSource?: () => BrainBioPerceptionState,
  options: { initialVariant?: OndeVariantId } = {},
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
    console.warn('[onde-gravitazionali] WebGL non disponibile', error)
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
  if (renderer) renderer.autoClear = true

  const scene = new THREE.Scene()
  // Camera immobile (nota §2): posizione, orientamento e apertura non cambiano mai.
  const camera = new THREE.PerspectiveCamera(FOV_DEG, 16 / 9, 0.05, 200)
  camera.position.set(0, 0, 0)
  camera.lookAt(0, 0, -1)

  const historyTexture = new THREE.DataTexture(new Uint8Array(ONDE_HISTORY_SIZE * 4), ONDE_HISTORY_SIZE, 1, THREE.RGBAFormat)
  historyTexture.magFilter = THREE.LinearFilter
  historyTexture.minFilter = THREE.LinearFilter
  historyTexture.wrapS = THREE.ClampToEdgeWrapping
  historyTexture.needsUpdate = true

  const fieldUniforms = {
    uHistory: { value: historyTexture },
    uHistShift: { value: 0 },
    uLagSpan: { value: 2.2 / ONDE_HISTORY_SPAN },
    uThroat: { value: 0.55 },
    uMouth: { value: 6.2 },
    uFarOpen: { value: 1 },
    uProfileExp: { value: 1.7 },
    uRings: { value: 34 },
    uRingQ: { value: 0.85 },
    uEllip: { value: 1.12 },
    uWing: { value: 0 },
    uTwist: { value: 0 },
    uBend: { value: 0 },
    uBendPhase: { value: 0 },
    uSlip: { value: 0 },
    uSlipPhase: { value: 0 },
    uDepth: { value: 26 },
    uRipple: { value: 0.04 },
    uPhase: { value: 0 },
    uSide: { value: 0 },
  }
  // Colori correnti, lisciati verso quelli delle impostazioni (nessuno stacco).
  const colorBase = { value: new THREE.Vector3(0.1, 0.38, 1.0) }
  const shadeUniforms = {
    uColorBase: colorBase,
    uRingWidth: { value: 0.07 },
    uThickness: { value: 1 },
    uDefinition: { value: 0 },
    uShear: { value: 0 },
    uArc: { value: 0.35 },
    uArcPhase: { value: 0 },
    uLines: { value: 0.55 },
    uLineCount: { value: 28 },
    uFlow: { value: 0 },
    uHaze: { value: 0.6 },
    uSparkle: { value: 0 },
    uSparkleStep: { value: 0 },
    uBright: { value: 0.3 },
    uFarTint: { value: 0 },
    uNearTint: { value: 0 },
    uColorHot: { value: new THREE.Vector3(0.36, 0.82, 1.0) },
    uColorPeak: { value: new THREE.Vector3(0.86, 0.95, 1.0) },
  }
  const surfaceMaterial = new THREE.ShaderMaterial({
    vertexShader: SURFACE_VERTEX,
    fragmentShader: SURFACE_FRAGMENT,
    uniforms: { ...fieldUniforms, ...shadeUniforms },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  })
  const dustUniforms = { uDustPhase: { value: 0 }, uPixel: { value: 1 } }
  const dustMaterial = new THREE.ShaderMaterial({
    vertexShader: DUST_VERTEX,
    fragmentShader: DUST_FRAGMENT,
    uniforms: { ...fieldUniforms, ...dustUniforms, uBright: shadeUniforms.uBright },
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
  const backgroundUniforms = {
    uCenter: { value: new THREE.Vector2(0, 0) },
    uAspect: { value: 16 / 9 },
    uGlow: { value: 0.5 },
    uColorBase: colorBase,
  }
  const backgroundMaterial = new THREE.ShaderMaterial({
    vertexShader: BACKGROUND_VERTEX,
    fragmentShader: BACKGROUND_FRAGMENT,
    uniforms: backgroundUniforms,
    depthTest: false,
    depthWrite: false,
  })
  const backgroundGeometry = new THREE.PlaneGeometry(2, 2)
  const background = new THREE.Mesh(backgroundGeometry, backgroundMaterial)
  background.frustumCulled = false
  background.renderOrder = -1
  scene.add(background)

  let surface: Mesh | null = null
  let dust: Dust | null = null
  let builtLowPower: boolean | null = null
  let engine: OndeEngine | null = createOndeEngine({
    seed: 1 + Math.floor(Math.random() * 100000),
    initialVariant: options.initialVariant,
  })
  let settings: AppSettings | null = null
  let bands: BandEnergies = { low: 0, lowMid: 0, mid: 0, high: 0 }
  let rafId = 0
  let lastRenderAt = 0
  let lastStepAt = 0
  let lastMusicalPosition = rhythmSource?.().musicalPosition ?? 0
  let width = 0
  let height = 0
  let pixelRatio = 0
  const throatCenter = new THREE.Vector3()
  let dustRandomSeed = 0x9e3779b9

  const dustRandom = () => {
    dustRandomSeed = (dustRandomSeed * 1664525 + 1013904223) >>> 0
    return dustRandomSeed / 4294967296
  }

  // Il cambio di densità ricostruisce solo la mesh: il motore (stato del campo) resta.
  const rebuild = (lowPower: boolean) => {
    if (surface) {
      scene.remove(surface.mesh)
      surface.geometry.dispose()
    }
    if (dust) {
      scene.remove(dust.points)
      dust.geometry.dispose()
    }
    const surfaceGeometry = lowPower ? createSurfaceGeometry(140, 84) : createSurfaceGeometry(240, 144)
    const surfaceMesh = new THREE.Mesh(surfaceGeometry, surfaceMaterial)
    surfaceMesh.frustumCulled = false
    const dustGeometry = createDustGeometry(lowPower ? 180 : 420, dustRandom)
    const dustPoints = new THREE.Points(dustGeometry, dustMaterial)
    dustPoints.frustumCulled = false
    scene.add(surfaceMesh)
    scene.add(dustPoints)
    surface = { geometry: surfaceGeometry, mesh: surfaceMesh }
    dust = { geometry: dustGeometry, points: dustPoints }
    builtLowPower = lowPower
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
    backgroundUniforms.uAspect.value = width / height
    dustUniforms.uPixel.value = (height * pixelRatio) / 540
  }

  // Colori dalle impostazioni di alto livello (preset e colori dinamici):
  // base → corpo delle onde, intenso → creste, flash → picchi. Inseguiti con
  // costante ~1,2 s, così un cambio di preset colore è una trasformazione.
  const followColors = (dt: number) => {
    if (!settings) return
    const k = dt > 0 ? 1 - Math.exp(-dt / 1.2) : 1
    const targets: [THREE.Vector3, string | undefined, RGB][] = [
      [colorBase.value, settings.basePinkColor, FALLBACK_BASE],
      [shadeUniforms.uColorHot.value, settings.hotPinkColor, FALLBACK_HOT],
      [shadeUniforms.uColorPeak.value, settings.whiteFlashColor, FALLBACK_PEAK],
    ]
    for (const [vector, hex, fallback] of targets) {
      const [r, g, b] = hexToRgb(hex, fallback)
      vector.x += (r - vector.x) * k
      vector.y += (g - vector.y) * k
      vector.z += (b - vector.z) * k
    }
  }

  const applyState = (activeEngine: OndeEngine) => {
    const s = activeEngine.state
    fieldUniforms.uHistShift.value = activeEngine.historyShift
    fieldUniforms.uLagSpan.value = s.lag / ONDE_HISTORY_SPAN
    fieldUniforms.uThroat.value = s.throat
    fieldUniforms.uMouth.value = s.mouth
    fieldUniforms.uFarOpen.value = s.farOpen
    fieldUniforms.uProfileExp.value = s.profileExp
    fieldUniforms.uRings.value = s.rings
    fieldUniforms.uRingQ.value = s.ringQ
    fieldUniforms.uEllip.value = s.ellipticity
    fieldUniforms.uWing.value = s.wing
    fieldUniforms.uTwist.value = s.twist
    fieldUniforms.uBend.value = s.bend
    fieldUniforms.uBendPhase.value = s.bendPhase
    fieldUniforms.uSlip.value = s.slip
    fieldUniforms.uSlipPhase.value = s.slipPhase
    fieldUniforms.uDepth.value = s.depth
    fieldUniforms.uRipple.value = s.ripple
    fieldUniforms.uPhase.value = s.travelPhase
    shadeUniforms.uRingWidth.value = s.ringWidth
    shadeUniforms.uThickness.value = s.thickness
    shadeUniforms.uDefinition.value = s.definition
    shadeUniforms.uShear.value = s.shear
    shadeUniforms.uArc.value = s.arc
    shadeUniforms.uArcPhase.value = s.arcPhase
    shadeUniforms.uLines.value = s.lines
    shadeUniforms.uFlow.value = s.flowPhase
    shadeUniforms.uHaze.value = s.haze
    shadeUniforms.uSparkle.value = s.sparkle
    shadeUniforms.uSparkleStep.value = s.sparkleStep % 997
    shadeUniforms.uBright.value = s.brightness
    shadeUniforms.uFarTint.value = s.farTint
    shadeUniforms.uNearTint.value = s.nearTint
    fieldUniforms.uSide.value = s.side
    // Il pulviscolo segue l'attraversamento, molto più lento delle onde.
    dustUniforms.uDustPhase.value = (s.travelPhase * 0.006) % 1
    ;(historyTexture.image.data as Uint8Array).set(activeEngine.history)
    historyTexture.needsUpdate = true
    // Bagliore del fondo attorno alla strozzatura (segue la flessione dell'asse).
    throatCenter.set(
      s.bend * Math.cos(s.bendPhase),
      s.bend * 0.6 * Math.sin(s.bendPhase),
      0.6 - s.depth * 0.5,
    )
    throatCenter.project(camera)
    // Nella disposizione laterale la strozzatura sta al centro dello schermo.
    backgroundUniforms.uCenter.value.set(throatCenter.x * (1 - s.side), throatCenter.y * (1 - s.side))
    // Nella disposizione laterale il centro è una sorgente luminosa (foto).
    backgroundUniforms.uGlow.value = s.haze * (0.4 + 0.6 * s.brightness) * (1 + 2.5 * s.side)
  }

  const render = () => {
    rafId = requestAnimationFrame(render)
    if (!renderer || !settings || !engine) return
    const now = performance.now()
    const lowPower = settings.lowPowerMode === true
    const frameMs = lowPower ? 1000 / 30 : 1000 / 60
    if (now - lastRenderAt < frameMs - 1) return
    lastRenderAt = now
    resize(lowPower)
    if (builtLowPower !== lowPower) rebuild(lowPower)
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
      beatPulse: rhythm?.beatPulse ?? 0,
      bands,
      pressure,
      profile: settings.motionProfile,
    })
    followColors(dt)
    applyState(engine)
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
      if (surface) {
        scene.remove(surface.mesh)
        surface.geometry.dispose()
      }
      if (dust) {
        scene.remove(dust.points)
        dust.geometry.dispose()
      }
      scene.remove(background)
      backgroundGeometry.dispose()
      surfaceMaterial.dispose()
      dustMaterial.dispose()
      backgroundMaterial.dispose()
      historyTexture.dispose()
      renderer?.dispose()
      renderer?.forceContextLoss()
      canvas.remove()
      renderer = null
      engine = null
      surface = null
      dust = null
    },
  }
}
