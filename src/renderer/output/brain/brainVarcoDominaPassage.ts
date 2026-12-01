// VARCO DOMINA — passaggio (PIANO-067, brief §4, §7, §8).
//
// Non è una seconda rete né un motore grafico: è un post-processo e una
// scena di particelle che lo stage della costellazione usa con il proprio
// `WebGLRenderer`, durante le sole fasi del viaggio (deroga Camera VARCO
// DOMINA in agents.md).
//
// - Post-processo della rete: la scena della costellazione si disegna in un
//   render target, poi un quad a pieno schermo applica
//   · il glitch temporale (perdita di sincronismo orizzontale, strappi a
//     blocchi, separazione cromatica) — brief §4;
//   · la lente del buco nero (deflessione radiale della materia, vortice
//     d'attrazione, orizzonte, anello di fotoni) — brief §7. Lente
//     «artistica», non simulazione astrofisica: deflessione ∝ R²/r come gli
//     shader pubblici di lensing più diffusi.
// - Tunnel: scia di particelle `LineSegments` (stessa infrastruttura
//   `BufferGeometry` + `DynamicDrawUsage` della rete) che scorrono verso la
//   camera ferma, stirate dalla velocità; anelli di densità e un percorso
//   sinuoso tolgono progressivamente i riferimenti (brief §8). L'optic flow
//   nasce dalla materia, non da una rotazione del quadro.
//
// Audio (brief §16, nessun segnale nuovo): `energy` (bande pesate, come la
// rete), `beatPulse`, `kickEnvelope`, `bandTransients.low/high`. In
// silenzio le modulazioni vanno a zero: resta il moto del viaggio, che non
// deve bloccarsi (nota del Vicario §10).

import * as THREE from 'three'

export type PassageAudio = {
  active: boolean
  energy: number
  beatPulse: number
  kick: number
  low: number
  high: number
}

export type NetworkPostParams = {
  glitch: number
  // Centro del buco nero in uv schermo (0..1) e raggio dell'orizzonte in
  // unità di altezza schermo; presence 0 = nessun buco nero.
  hole: [number, number]
  holeRadius: number
  presence: number
  lens: number
  exposure: number
  audio: PassageAudio
}

export type TunnelParams = {
  // Avanzamento del tunnel 0..1 (oltre 1: coda di dissolvenza).
  progress: number
  exposure: number
  audio: PassageAudio
  // Glitch che maschera i rallentamenti dei frame (0..1); assente = nessuno.
  glitch?: number
}

export type DominaPassage = {
  // Disco di materia attorno al buco nero, nella scena della rete: la lente
  // lo curva, così la soglia ha una presenza spaziale (brief §7).
  attachAccretion(scene: THREE.Scene): void
  placeAccretion(center: [number, number, number], normal: [number, number, number]): void
  updateAccretion(dtMs: number, presence: number, audio: PassageAudio): void
  renderNetwork(scene: THREE.Scene, camera: THREE.Camera, params: NetworkPostParams, now: number): void
  renderTunnel(dtMs: number, params: TunnelParams, now: number): void
  resize(width: number, height: number): void
  dispose(): void
}

const TUNNEL_PARTICLES = 1_600
const TUNNEL_PARTICLES_LOW_POWER = 800
const TUNNEL_RING_SHARE = 0.35
const TUNNEL_RINGS = 24
const TUNNEL_RADIUS = 150
const TUNNEL_FAR = 3_200
// Velocità di punta (unità/s): la crociera della rete è 150, qui ~45×.
const TUNNEL_TOP_SPEED = 7_000
const GLITCH_RESEED_MS = 70
// Fasce del tunnel ridisegnate spostate quando i frame rallentano
// (disp. Capo Supremo 2026-11-28: «ogni tanto il varco rallenta, puoi
// glitchare anche lì»): stesso linguaggio delle fasce dello stage.
const TUNNEL_GLITCH_BANDS = 6
const TUNNEL_GLITCH_MAX_SHIFT_PX = 90
const ACCRETION_PARTICLES = 2_400
const ACCRETION_PARTICLES_LOW_POWER = 1_200
// In unità di mondo: orizzonte del buco nero dello stage (110).
const ACCRETION_INNER = 190
const ACCRETION_OUTER = 1_250

const POST_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

const POST_FRAGMENT = /* glsl */ `
  uniform sampler2D tScene;
  uniform float aspect;
  uniform float glitch;
  uniform float seed;
  uniform vec2 hole;
  uniform float holeRadius;
  uniform float presence;
  uniform float lens;
  uniform float swirl;
  uniform float ringGain;
  uniform vec3 ringColor;
  uniform float exposure;
  uniform float time;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

  vec3 sampleScene(vec2 uv, float split, vec2 dir) {
    vec3 color;
    color.r = texture2D(tScene, clamp(uv + dir * split, 0.0, 1.0)).r;
    color.g = texture2D(tScene, clamp(uv, 0.0, 1.0)).g;
    color.b = texture2D(tScene, clamp(uv - dir * split, 0.0, 1.0)).b;
    return color;
  }

  void main() {
    vec2 uv = vUv;
    float split = 0.0;
    vec2 splitDir = vec2(1.0, 0.0);

    // Glitch temporale: righe fuori sincronismo, blocchi strappati,
    // separazione cromatica. Nessun lampo di luminanza: niente strobo.
    if (glitch > 0.001) {
      float row = floor(uv.y * 54.0);
      float rowHash = hash(vec2(row, seed));
      float tearRow = step(1.0 - 0.45 * glitch, rowHash);
      uv.x += (hash(vec2(row, seed + 7.0)) - 0.5) * 0.42 * glitch * tearRow;
      uv.x += sin(uv.y * 38.0 + seed * 3.1) * 0.012 * glitch;
      vec2 block = floor(uv * vec2(14.0, 8.0));
      float blockHash = hash(block + seed * 3.0);
      uv += step(1.0 - 0.16 * glitch, blockHash) *
        (vec2(hash(block + 1.7), hash(block + 2.3)) - 0.5) * 0.22 * glitch;
      uv.y = fract(uv.y + glitch * 0.05 * sin(seed * 1.7));
      split += 0.018 * glitch;
    }

    // Lente del buco nero.
    vec2 p = (uv - hole) * vec2(aspect, 1.0);
    float r = length(p);
    float shadow = 1.0;
    float ring = 0.0;
    if (presence > 0.001) {
      float R = max(holeRadius, 1e-4);
      vec2 dir = r > 1e-5 ? p / r : vec2(0.0);
      float deflect = lens * presence * R * R / max(r, R * 0.6);
      // Vortice: la materia vicina all'orizzonte gira attorno al centro.
      float angle = swirl * presence * R / max(r, R * 0.6);
      float c = cos(angle);
      float s = sin(angle);
      vec2 bent = mat2(c, -s, s, c) * (p - dir * deflect);
      uv = hole + bent / vec2(aspect, 1.0);
      split += 0.006 * presence * smoothstep(R * 3.0, R, r);
      splitDir = dir;
      shadow = mix(1.0, smoothstep(R * 0.97, R * 1.05, r), presence);
      float theta = atan(p.y, p.x);
      float outside = smoothstep(R * 0.98, R * 1.06, r);
      float band = exp(-pow((r - R * 1.14) / (R * 0.07), 2.0));
      float halo = exp(-pow((r - R * 1.14) / (R * 0.6), 2.0)) * 0.22 * outside;
      float flow = 0.55 + 0.45 * sin(theta * 3.0 - time * 2.2 + r / R * 4.0);
      ring = (band * flow + halo) * ringGain * presence;
    }

    vec3 color = sampleScene(uv, split, splitDir) * shadow;
    color += ringColor * ring;
    gl_FragColor = vec4(color * exposure, 1.0);
    #include <colorspace_fragment>
  }
`

function hsl(h: number, s: number, l: number, out: number[]): void {
  const hue = ((h % 1) + 1) % 1
  const a = s * Math.min(l, 1 - l)
  const channel = (n: number) => {
    const k = (n + hue * 12) % 12
    return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))
  }
  out[0] = channel(0)
  out[1] = channel(8)
  out[2] = channel(4)
}

const smooth = (edge0: number, edge1: number, value: number) => {
  const t = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

// Profilo di velocità del tunnel (0..1 → frazione della punta): uscita
// dall'orizzonte, accelerazione, rallentamento finale verso DOMINA.
export function tunnelSpeedFactor(progress: number): number {
  if (progress <= 0.12) return 0.25 + 0.75 * smooth(0, 0.12, progress)
  if (progress <= 0.75) return 1 + 0.35 * smooth(0.12, 0.75, progress)
  return 1.35 - 1.2 * smooth(0.75, 1, Math.min(1, progress))
}

export function createDominaPassage(renderer: THREE.WebGLRenderer, lowPowerMode: boolean): DominaPassage {
  const size = renderer.getDrawingBufferSize(new THREE.Vector2())
  const target = new THREE.WebGLRenderTarget(Math.max(1, size.x), Math.max(1, size.y), {
    type: THREE.HalfFloatType,
    depthBuffer: true,
  })
  const postMaterial = new THREE.ShaderMaterial({
    uniforms: {
      tScene: { value: target.texture },
      aspect: { value: size.x / Math.max(1, size.y) },
      glitch: { value: 0 },
      seed: { value: 0 },
      hole: { value: new THREE.Vector2(0.5, 0.5) },
      holeRadius: { value: 0.05 },
      presence: { value: 0 },
      lens: { value: 0 },
      swirl: { value: 0 },
      ringGain: { value: 0 },
      ringColor: { value: new THREE.Color(1, 0.6, 0.3) },
      exposure: { value: 1 },
      time: { value: 0 },
    },
    vertexShader: POST_VERTEX,
    fragmentShader: POST_FRAGMENT,
    depthTest: false,
    depthWrite: false,
  })
  const quadGeometry = new THREE.PlaneGeometry(2, 2)
  const postQuad = new THREE.Mesh(quadGeometry, postMaterial)
  postQuad.frustumCulled = false
  const postScene = new THREE.Scene()
  postScene.add(postQuad)
  const postCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  let seed = 0
  let seedAt = 0
  const tunnelGlitchSize = new THREE.Vector2()

  // --- Tunnel ---------------------------------------------------------------
  const count = lowPowerMode ? TUNNEL_PARTICLES_LOW_POWER : TUNNEL_PARTICLES
  const ringCount = Math.floor(count * TUNNEL_RING_SHARE)
  const perRing = Math.max(8, Math.floor(ringCount / TUNNEL_RINGS))
  const angle = new Float32Array(count)
  const radius = new Float32Array(count)
  const depth = new Float32Array(count)
  const hueOffset = new Float32Array(count)
  const ringOf = new Int16Array(count).fill(-1)
  const ringDepth = new Float32Array(TUNNEL_RINGS)
  let rng = 0x9e3779b9
  const random = () => {
    rng ^= rng << 13
    rng ^= rng >>> 17
    rng ^= rng << 5
    return ((rng >>> 0) % 1_000_000) / 1_000_000
  }
  for (let ring = 0; ring < TUNNEL_RINGS; ring++) ringDepth[ring] = -random() * TUNNEL_FAR
  for (let i = 0; i < count; i++) {
    const ring = i < perRing * TUNNEL_RINGS ? Math.floor(i / perRing) : -1
    ringOf[i] = ring
    angle[i] = ring >= 0 ? ((i % perRing) / perRing) * Math.PI * 2 + ring * 0.37 : random() * Math.PI * 2
    radius[i] = TUNNEL_RADIUS * (ring >= 0 ? 1.05 : 0.35 + random() * 0.95)
    depth[i] = -random() * TUNNEL_FAR
    hueOffset[i] = random() * 0.18
  }
  const tunnelPositions = new THREE.BufferAttribute(new Float32Array(count * 6), 3).setUsage(THREE.DynamicDrawUsage)
  const tunnelColors = new THREE.BufferAttribute(new Float32Array(count * 6), 3).setUsage(THREE.DynamicDrawUsage)
  const tunnelGeometry = new THREE.BufferGeometry()
  tunnelGeometry.setAttribute('position', tunnelPositions)
  tunnelGeometry.setAttribute('color', tunnelColors)
  const tunnelMaterial = new THREE.LineBasicMaterial({
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
  })
  const tunnelLines = new THREE.LineSegments(tunnelGeometry, tunnelMaterial)
  tunnelLines.frustumCulled = false
  const tunnelScene = new THREE.Scene()
  tunnelScene.add(tunnelLines)
  const tunnelCamera = new THREE.PerspectiveCamera(78, size.x / Math.max(1, size.y), 1, TUNNEL_FAR + 200)
  tunnelCamera.position.set(0, 0, 0)
  tunnelCamera.lookAt(0, 0, -1)
  let travel = 0
  let baseHue = 0.62
  const rgb = [0, 0, 0]
  const tunnelBackground = new THREE.Color()

  const bendAt = (z: number, bend: number, out: number[]) => {
    const w = z - travel
    out[0] = Math.sin(w * 0.0021) * bend
    out[1] = Math.cos(w * 0.0016) * bend * 0.7
  }
  const offset = [0, 0]
  const origin = [0, 0]

  // --- Disco di accrescimento ---------------------------------------------
  const dustCount = lowPowerMode ? ACCRETION_PARTICLES_LOW_POWER : ACCRETION_PARTICLES
  const dustRadius = new Float32Array(dustCount)
  const dustAngle = new Float32Array(dustCount)
  const dustHeight = new Float32Array(dustCount)
  const respawnRadius = () => ACCRETION_INNER + (ACCRETION_OUTER - ACCRETION_INNER) * random() ** 1.6
  for (let i = 0; i < dustCount; i++) {
    dustRadius[i] = respawnRadius()
    dustAngle[i] = random() * Math.PI * 2
    dustHeight[i] = (random() - 0.5) * (i % 5 === 0 ? 420 : 46)
  }
  const dustPositions = new THREE.BufferAttribute(new Float32Array(dustCount * 3), 3).setUsage(THREE.DynamicDrawUsage)
  const dustColors = new THREE.BufferAttribute(new Float32Array(dustCount * 3), 3).setUsage(THREE.DynamicDrawUsage)
  const dustGeometry = new THREE.BufferGeometry()
  dustGeometry.setAttribute('position', dustPositions)
  dustGeometry.setAttribute('color', dustColors)
  const dustMaterial = new THREE.PointsMaterial({
    size: 7,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    sizeAttenuation: true,
  })
  const dust = new THREE.Points(dustGeometry, dustMaterial)
  dust.frustumCulled = false
  dust.visible = false
  const dustCenter = new THREE.Vector3()
  const dustU = new THREE.Vector3(1, 0, 0)
  const dustV = new THREE.Vector3(0, 0, 1)
  const dustN = new THREE.Vector3(0, 1, 0)

  return {
    attachAccretion(scene) {
      scene.add(dust)
    },

    placeAccretion(center, normal) {
      dustCenter.set(center[0], center[1], center[2])
      // Disco inclinato rispetto alla traiettoria: si vede di sbieco.
      const n = new THREE.Vector3(normal[0], normal[1], normal[2]).normalize()
      const helper = Math.abs(n.y) < 0.9 ? new THREE.Vector3(0, 1, 0) : new THREE.Vector3(1, 0, 0)
      const side = new THREE.Vector3().crossVectors(n, helper).normalize()
      dustN.copy(n).multiplyScalar(0.42).addScaledVector(helper, 0.9).normalize()
      dustU.crossVectors(dustN, side).normalize()
      dustV.crossVectors(dustN, dustU).normalize()
    },

    updateAccretion(dtMs, presence, audio) {
      dust.visible = presence > 0.001
      if (!dust.visible) return
      const dtS = dtMs / 1000
      const live = audio.active ? 1 : 0
      // Orbita kepleriana e caduta lenta verso l'orizzonte: moto locale
      // della materia, mai del quadro.
      const glow = presence * (0.55 + 0.35 * audio.energy * live + 0.45 * audio.beatPulse * live)
      const positions = dustPositions.array as Float32Array
      const colors = dustColors.array as Float32Array
      for (let i = 0; i < dustCount; i++) {
        const r = dustRadius[i]
        dustAngle[i] += (1.6 * (ACCRETION_INNER / r) ** 1.5) * dtS
        dustRadius[i] -= r * 0.05 * dtS * (1 + 0.6 * audio.low * live)
        if (dustRadius[i] < ACCRETION_INNER) dustRadius[i] = respawnRadius()
        const c = Math.cos(dustAngle[i]) * dustRadius[i]
        const sn = Math.sin(dustAngle[i]) * dustRadius[i]
        const h = dustHeight[i] * (dustRadius[i] / ACCRETION_OUTER)
        const o = i * 3
        positions[o] = dustCenter.x + dustU.x * c + dustV.x * sn + dustN.x * h
        positions[o + 1] = dustCenter.y + dustU.y * c + dustV.y * sn + dustN.y * h
        positions[o + 2] = dustCenter.z + dustU.z * c + dustV.z * sn + dustN.z * h
        const heat = 1 - (dustRadius[i] - ACCRETION_INNER) / (ACCRETION_OUTER - ACCRETION_INNER)
        hsl(0.04 + 0.6 * (1 - heat) ** 2, 0.75, 0.35 + 0.35 * heat, rgb)
        const gain = glow * (0.35 + 0.9 * heat) * (i % 9 === 0 ? 1 + 1.5 * audio.high * live : 1)
        colors[o] = rgb[0] * gain
        colors[o + 1] = rgb[1] * gain
        colors[o + 2] = rgb[2] * gain
      }
      dustPositions.needsUpdate = true
      dustColors.needsUpdate = true
    },

    renderNetwork(scene, camera, params, now) {
      if (now - seedAt >= GLITCH_RESEED_MS) {
        seed = (seed + 1) % 997
        seedAt = now
      }
      const u = postMaterial.uniforms
      const audio = params.audio
      const live = audio.active ? 1 : 0
      u.glitch.value = params.glitch
      u.seed.value = seed
      u.hole.value.set(params.hole[0], params.hole[1])
      u.holeRadius.value = params.holeRadius
      u.presence.value = params.presence
      // Tensione del campo: il basso tende la lente, il colpo accende l'anello.
      u.lens.value = params.lens * (1 + 0.15 * audio.low * live)
      u.swirl.value = 0.9 * params.presence
      u.ringGain.value = 0.55 + live * (0.5 * audio.energy + 0.6 * audio.beatPulse)
      hsl(0.06 + 0.05 * audio.high * live, 0.85, 0.58, rgb)
      u.ringColor.value.setRGB(rgb[0], rgb[1], rgb[2])
      u.exposure.value = params.exposure
      u.time.value = now / 1000
      renderer.setRenderTarget(target)
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      renderer.render(postScene, postCamera)
    },

    renderTunnel(dtMs, params, now) {
      const audio = params.audio
      const live = audio.active ? 1 : 0
      const p = Math.max(0, params.progress)
      const speed = TUNNEL_TOP_SPEED * tunnelSpeedFactor(Math.min(1, p))
      const step = speed * (dtMs / 1000)
      travel += step
      baseHue += step * 0.000012
      // La musica modula la densità luminosa della materia, non la velocità
      // (brief §8: niente zoom percussivo).
      const glow = (0.45 + 0.55 * audio.energy * live) * (1 + 0.7 * audio.beatPulse * live)
      const ringGlow = 0.6 + 1.2 * audio.low * live + 0.5 * audio.kick * live
      const sparkle = 1 + 2 * audio.high * live
      const stretch = Math.max(20, Math.min(900, speed * 0.06))
      const bend = 90 * (0.35 + 0.65 * smooth(0.1, 0.6, p))
      for (let ring = 0; ring < TUNNEL_RINGS; ring++) {
        ringDepth[ring] += step
        if (ringDepth[ring] > 0) ringDepth[ring] -= TUNNEL_FAR
      }
      bendAt(0, bend, origin)
      const positions = tunnelPositions.array as Float32Array
      const colors = tunnelColors.array as Float32Array
      for (let i = 0; i < count; i++) {
        const ring = ringOf[i]
        let z: number
        if (ring >= 0) {
          z = ringDepth[ring]
        } else {
          depth[i] += step
          if (depth[i] > 0) depth[i] -= TUNNEL_FAR
          z = depth[i]
        }
        bendAt(z, bend, offset)
        const x = Math.cos(angle[i]) * radius[i] + offset[0] - origin[0]
        const y = Math.sin(angle[i]) * radius[i] + offset[1] - origin[1]
        const tail = Math.max(-TUNNEL_FAR, z - stretch)
        const o = i * 6
        positions[o] = x
        positions[o + 1] = y
        positions[o + 2] = z
        positions[o + 3] = x
        positions[o + 4] = y
        positions[o + 5] = tail
        const fade = smooth(TUNNEL_FAR, TUNNEL_FAR * 0.55, -z) * smooth(0, 60, -z)
        const gain = (ring >= 0 ? ringGlow * 0.55 : glow) * (i % 7 === 0 ? sparkle : 1) * fade * params.exposure
        hsl(baseHue + hueOffset[i] + z * 0.00008, 0.8, 0.55, rgb)
        colors[o] = rgb[0] * gain
        colors[o + 1] = rgb[1] * gain
        colors[o + 2] = rgb[2] * gain
        colors[o + 3] = rgb[0] * gain * 0.08
        colors[o + 4] = rgb[1] * gain * 0.08
        colors[o + 5] = rgb[2] * gain * 0.08
      }
      tunnelPositions.needsUpdate = true
      tunnelColors.needsUpdate = true
      hsl(baseHue + 0.5, 0.6, 0.03, rgb)
      tunnelBackground.setRGB(rgb[0] * params.exposure, rgb[1] * params.exposure, rgb[2] * params.exposure, THREE.SRGBColorSpace)
      renderer.setClearColor(tunnelBackground, 1)
      renderer.setRenderTarget(null)
      renderer.render(tunnelScene, tunnelCamera)
      const glitch = params.glitch ?? 0
      if (glitch < 0.02) return
      if (now - seedAt >= GLITCH_RESEED_MS) {
        seed = (seed + 1) % 997
        seedAt = now
      }
      const size = renderer.getSize(tunnelGlitchSize)
      const width = size.x
      const height = size.y
      const unit = (n: number) => {
        const v = Math.sin(n * 12.9898) * 43758.5453
        return v - Math.floor(v)
      }
      const autoClear = renderer.autoClear
      renderer.autoClear = false
      renderer.setScissorTest(true)
      let y = 0
      for (let band = 0; band < TUNNEL_GLITCH_BANDS && y < height; band++) {
        const bandHeight = Math.max(8, Math.round(height * (0.04 + unit(seed * 31 + band) * 0.16)))
        y += Math.round(height * unit(seed * 17 + band * 3) * 0.12)
        const shift = (unit(seed * 13 + band * 7) - 0.5) * 2 * TUNNEL_GLITCH_MAX_SHIFT_PX * glitch
        renderer.setScissor(0, y, width, bandHeight)
        renderer.setViewport(shift, 0, width, height)
        renderer.clear()
        renderer.render(tunnelScene, tunnelCamera)
        y += bandHeight
      }
      renderer.setScissorTest(false)
      renderer.setViewport(0, 0, width, height)
      renderer.autoClear = autoClear
    },

    resize(width, height) {
      const buffer = renderer.getDrawingBufferSize(new THREE.Vector2())
      target.setSize(Math.max(1, buffer.x), Math.max(1, buffer.y))
      postMaterial.uniforms.aspect.value = width / Math.max(1, height)
      tunnelCamera.aspect = width / Math.max(1, height)
      tunnelCamera.updateProjectionMatrix()
    },

    dispose() {
      target.dispose()
      postMaterial.dispose()
      quadGeometry.dispose()
      tunnelGeometry.dispose()
      tunnelMaterial.dispose()
      dust.removeFromParent()
      dustGeometry.dispose()
      dustMaterial.dispose()
    },
  }
}
