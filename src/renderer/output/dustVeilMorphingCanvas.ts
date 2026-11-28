import type { AppSettings, BandEnergies, VisualStatePayload } from '@shared/types'
import type { BrainRhythmState } from './brain/brainRhythm'

// DUST VEIL — algoritmo di Morphing (PIANO-069; brief Visual
// `team/briefs/brief-dust-veil-2026-11-28.md`, nota del Vicario
// `nota-vicario-dust-veil-2026-11-28.md`).
//
// Materia granulare-luminosa sospesa nel nero: masse oblique fatte di punti,
// fibre e abrasioni, mai riempite, con bordi sfilacciati. Ogni
// configurazione è un campo di densità (lastre inclinate porose e
// incomplete) a bassa risoluzione; la grana si accende per pixel dove la
// densità supera una soglia di rumore fissa, quindi la materia «si manifesta
// per densità» e non si chiude mai del tutto (`coverage` < 1).
//
// Stati dichiarativi (nota §3), senza stacchi: LATENZA (solo all'avvio),
// EMERSIONE, TENSIONE PIENA, DISGREGAZIONE RICOMPOSITIVA. Durante la
// disgregazione la configurazione corrente si spezza in campi di densità e
// migra verso il baricentro della successiva, che emerge dalla stessa
// direzione: A e B sono composti in UN solo campo e accendono la stessa grana
// (nota §2: nessun doppio campo particellare in dissolvenza). Finita la
// disgregazione la successiva è già in tensione piena (passaggio 4 → 2).
// Le quattro varianti (Dust Slab, Fiber Cloud, Scar Surface, Veil Fragment)
// sono pesi della stessa grammatica; il carattere della grana appartiene
// alla materia che la porta, quindi durante il passaggio cambia per zone.
//
// Musica (brief §9, nota §5), tutte le durate in battiti (`musicalPosition`):
// low = peso e compattezza dei nuclei; lowMid = deriva interna e trazione
// delle corsie oblique; mid = riorientamento delle fibre; high = solo
// scintillio e nervosismo della grana, piccoli; beat = addensamento dei
// nuclei e contrazione della periferia, decadimento curvo, mai il quadro.
// Nel silenzio il tempo musicale è fermo: niente deriva, tremore, scintillio
// o passaggio di stato; la materia resta visibile e ferma (Check Silenzio).
// Camera ferma: si muove la grana dentro le masse, le masse non traslano,
// non ruotano e non scalano come blocco (Check Camera, nessuna deroga).
// Colore (nota §6): palette fredda propria della grammatica, come le
// membrane di Fluid Lattice; il Color State non viene letto né modificato e
// resta del layer colore/flash sotto (blend `screen`).
// Costo (Check Costo): campo 160×90 (100×56 in low power) composto per frame,
// grana a 640×360 (400×225), pixel neri saltati, un `putImageData`, 30 fps
// (20 in low power); texture di rumore create una volta per controller.

export type DustVeilState = 'latenza' | 'emersione' | 'tensione' | 'disgregazione'
export type DustVeilVariant = 'dust-slab' | 'fiber-cloud' | 'scar-surface' | 'veil-fragment'

export const DUST_VEIL_VARIANTS: readonly DustVeilVariant[] = [
  'dust-slab',
  'fiber-cloud',
  'scar-surface',
  'veil-fragment',
]

type VariantWeights = {
  dot: number
  fiber: number
  scar: number
  voids: number
  fray: number
  coverage: number
  accent: readonly [number, number, number]
}

// Pesi delle varianti (brief §10). Accenti cromatici solo «con parsimonia».
const VARIANT_WEIGHTS: Record<DustVeilVariant, VariantWeights> = {
  'dust-slab': { dot: 1, fiber: 0.22, scar: 0, voids: 0.12, fray: 0.55, coverage: 0.62, accent: [118, 112, 168] },
  'fiber-cloud': { dot: 0.32, fiber: 1, scar: 0, voids: 0.25, fray: 0.7, coverage: 0.5, accent: [138, 126, 226] },
  'scar-surface': { dot: 0.85, fiber: 0.25, scar: 1, voids: 0.05, fray: 0.35, coverage: 0.66, accent: [16, 74, 94] },
  'veil-fragment': { dot: 0.62, fiber: 0.4, scar: 0, voids: 0.85, fray: 1, coverage: 0.42, accent: [70, 76, 150] },
}

export function dustVeilVariantWeights(variant: DustVeilVariant): VariantWeights {
  return VARIANT_WEIGHTS[variant]
}

export type DustVeilTiming = {
  latencyBeats: number
  emergenceBeats: number
  tensionBeats: number
  disgregationBeats: number
}

/** Durate in battiti per profilo: techno più fitto, ambient più sospeso. */
export function dustVeilTiming(profile: AppSettings['motionProfile'] | undefined): DustVeilTiming {
  if (profile === 'techno') return { latencyBeats: 4, emergenceBeats: 8, tensionBeats: 16, disgregationBeats: 12 }
  if (profile === 'ambient') return { latencyBeats: 10, emergenceBeats: 20, tensionBeats: 40, disgregationBeats: 28 }
  return { latencyBeats: 6, emergenceBeats: 12, tensionBeats: 24, disgregationBeats: 16 }
}

export type DustVeilPhase = { state: DustVeilState; beats: number }

function phaseLength(state: DustVeilState, timing: DustVeilTiming): number {
  if (state === 'latenza') return timing.latencyBeats
  if (state === 'emersione') return timing.emergenceBeats
  if (state === 'tensione') return timing.tensionBeats
  return timing.disgregationBeats
}

/**
 * Avanza gli stati. LATENZA ed EMERSIONE vivono solo all'avvio; poi il ciclo
 * è TENSIONE → DISGREGAZIONE (con la successiva che emerge) → TENSIONE della
 * successiva (`rebirth`). Con `step` = 0 (silenzio) nulla cambia.
 */
export function advanceDustVeilPhase(
  phase: DustVeilPhase,
  step: number,
  timing: DustVeilTiming,
): { phase: DustVeilPhase; rebirth: boolean } {
  let { state, beats } = phase
  beats += Math.max(0, step)
  let rebirth = false
  let length = phaseLength(state, timing)
  while (beats >= length && length > 0) {
    beats -= length
    if (state === 'latenza') state = 'emersione'
    else if (state === 'emersione') state = 'tensione'
    else if (state === 'tensione') state = 'disgregazione'
    else {
      state = 'tensione'
      rebirth = true
    }
    length = phaseLength(state, timing)
  }
  return { phase: { state, beats }, rebirth }
}

const LATENT_REVEAL = 0.14

/** Quota di densità rivelata dalla configurazione corrente nel suo stato. */
export function dustVeilReveal(state: DustVeilState, progress: number): number {
  const t = clamp01(progress)
  if (state === 'latenza') return LATENT_REVEAL
  if (state === 'emersione') return LATENT_REVEAL + (1 - LATENT_REVEAL) * smooth(t)
  if (state === 'tensione') return 1
  // Disgregazione: la soglia cede solo in parte, il resto lo fa la rottura.
  return 1 - 0.55 * smooth(t)
}

type Config = {
  variant: DustVeilVariant
  weights: VariantWeights
  density: Float32Array
  angle: Float32Array
  scatterX: Float32Array
  scatterY: Float32Array
  centroidX: number
  centroidY: number
  timing: DustVeilTiming
  noiseOffset: number
}

function clamp01(value: number): number {
  return value <= 0 ? 0 : value >= 1 ? 1 : Number.isFinite(value) ? value : 0
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t)
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  return smooth(clamp01((value - edge0) / (edge1 - edge0)))
}

function seeded(seed: number): () => number {
  let state = (seed * 2654435761) >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const NOISE_SIZE = 128
const NOISE_MASK = NOISE_SIZE - 1
const GRAIN_SIZE = 512
const GRAIN_MASK = GRAIN_SIZE - 1

/** Rumore di valore liscio e ripetibile, 128×128, in [0,1]. */
function createSmoothNoise(random: () => number, cells: number): Float32Array {
  const grid = new Float32Array(cells * cells)
  for (let i = 0; i < grid.length; i += 1) grid[i] = random()
  const out = new Float32Array(NOISE_SIZE * NOISE_SIZE)
  const step = NOISE_SIZE / cells
  for (let y = 0; y < NOISE_SIZE; y += 1) {
    for (let x = 0; x < NOISE_SIZE; x += 1) {
      const gx = x / step
      const gy = y / step
      const x0 = Math.floor(gx) % cells
      const y0 = Math.floor(gy) % cells
      const x1 = (x0 + 1) % cells
      const y1 = (y0 + 1) % cells
      const ax = smooth(gx - Math.floor(gx))
      const ay = smooth(gy - Math.floor(gy))
      const top = grid[y0 * cells + x0] + (grid[y0 * cells + x1] - grid[y0 * cells + x0]) * ax
      const bottom = grid[y1 * cells + x0] + (grid[y1 * cells + x1] - grid[y1 * cells + x0]) * ax
      out[y * NOISE_SIZE + x] = top + (bottom - top) * ay
    }
  }
  return out
}

function sampleNoise(noise: Float32Array, x: number, y: number): number {
  const fx = Math.floor(x)
  const fy = Math.floor(y)
  const ax = x - fx
  const ay = y - fy
  const x0 = fx & NOISE_MASK
  const y0 = fy & NOISE_MASK
  const x1 = (x0 + 1) & NOISE_MASK
  const y1 = (y0 + 1) & NOISE_MASK
  const top = noise[y0 * NOISE_SIZE + x0] + (noise[y0 * NOISE_SIZE + x1] - noise[y0 * NOISE_SIZE + x0]) * ax
  const bottom = noise[y1 * NOISE_SIZE + x0] + (noise[y1 * NOISE_SIZE + x1] - noise[y1 * NOISE_SIZE + x0]) * ax
  return top + (bottom - top) * ay
}

/** Fibre: righe di rumore stirate lungo x, sottili e rade, in [0,255]. */
function createFiberTexture(random: () => number): Uint8Array {
  const out = new Uint8Array(GRAIN_SIZE * GRAIN_SIZE)
  const row = new Float32Array(GRAIN_SIZE)
  const radius = 11
  const span = radius * 2 + 1
  const sigma = Math.sqrt(1 / 12 / span)
  for (let y = 0; y < GRAIN_SIZE; y += 1) {
    for (let x = 0; x < GRAIN_SIZE; x += 1) row[x] = random()
    const rowGain = 0.35 + random() * 0.65
    let sum = 0
    for (let k = -radius; k <= radius; k += 1) sum += row[k & GRAIN_MASK]
    for (let x = 0; x < GRAIN_SIZE; x += 1) {
      const value = (sum / span - 0.5) / sigma
      const fiber = clamp01((value - 0.9) / 1.1) * rowGain
      out[y * GRAIN_SIZE + x] = Math.round(fiber * 255)
      sum += row[(x + radius + 1) & GRAIN_MASK] - row[(x - radius) & GRAIN_MASK]
    }
  }
  return out
}

function createWhiteTexture(random: () => number): Uint8Array {
  const out = new Uint8Array(GRAIN_SIZE * GRAIN_SIZE)
  for (let i = 0; i < out.length; i += 1) out[i] = Math.floor(random() * 256)
  return out
}

type Textures = {
  dots: Uint8Array
  jitter: Uint8Array
  fibers: Uint8Array
  shape: Float32Array
  fray: Float32Array
  breath: Float32Array
  voids: Float32Array
  breakup: Float32Array
  laneSpeed: Float32Array
  lanePhase: Float32Array
}

function createTextures(seed: number): Textures {
  const random = seeded(seed)
  const laneSpeed = new Float32Array(64)
  const lanePhase = new Float32Array(64)
  for (let i = 0; i < 64; i += 1) {
    laneSpeed[i] = 0.45 + random() * 1.1
    lanePhase[i] = random() * Math.PI * 2
  }
  return {
    dots: createWhiteTexture(random),
    jitter: createWhiteTexture(random),
    fibers: createFiberTexture(random),
    shape: createSmoothNoise(random, 16),
    fray: createSmoothNoise(random, 24),
    breath: createSmoothNoise(random, 8),
    voids: createSmoothNoise(random, 12),
    breakup: createSmoothNoise(random, 20),
    laneSpeed,
    lanePhase,
  }
}

/** Sceglie la variante successiva senza ripetere quella appena vista. */
export function nextDustVeilVariant(previous: DustVeilVariant | null, roll: number): DustVeilVariant {
  const pool = DUST_VEIL_VARIANTS.filter((variant) => variant !== previous)
  return pool[Math.min(pool.length - 1, Math.floor(clamp01(roll) * pool.length))]
}

/**
 * Configurazione: 1–3 lastre oblique porose e incomplete. L'inclinazione è
 * della materia (nota §4), non del quadro. La massa resta minoritaria: il
 * nero isola e fa respirare (brief §12).
 */
export function createDustVeilConfig(
  seed: number,
  previous: DustVeilVariant | null,
  fieldWidth: number,
  fieldHeight: number,
  timing: DustVeilTiming,
  shape: Float32Array,
): Config {
  const random = seeded(seed)
  const variant = nextDustVeilVariant(previous, random())
  const weights = VARIANT_WEIGHTS[variant]
  const count = variant === 'veil-fragment' ? 1 + Math.floor(random() * 2) : 1 + Math.floor(random() * 3)
  const sign = random() < 0.5 ? -1 : 1
  const slabs = Array.from({ length: count }, () => {
    const angle = sign * (0.21 + random() * 0.45) + (random() - 0.5) * 0.22
    const thicknessBase = variant === 'veil-fragment' ? 0.09 : variant === 'fiber-cloud' ? 0.11 : 0.13
    return {
      cx: 0.22 + random() * 0.56,
      cy: 0.26 + random() * 0.48,
      half: 0.16 + random() * 0.2,
      thick: thicknessBase + random() * 0.1,
      angle,
      cos: Math.cos(angle),
      sin: Math.sin(angle),
      evaporate: random() < 0.5 ? -1 : 1,
      strength: 0.75 + random() * 0.35,
    }
  })
  const softness = variant === 'scar-surface' ? 0.18 : variant === 'veil-fragment' ? 0.5 : 0.32
  const aspect = fieldWidth / fieldHeight
  const size = fieldWidth * fieldHeight
  const density = new Float32Array(size)
  const angleField = new Float32Array(size)
  const scatterX = new Float32Array(size)
  const scatterY = new Float32Array(size)
  const ox = random() * NOISE_SIZE
  const oy = random() * NOISE_SIZE
  let mass = 0
  let mx = 0
  let my = 0
  for (let y = 0; y < fieldHeight; y += 1) {
    for (let x = 0; x < fieldWidth; x += 1) {
      const nx = x / fieldWidth
      const ny = y / fieldHeight
      const i = y * fieldWidth + x
      const porous = sampleNoise(shape, ox + x * 0.55, oy + y * 0.55)
      const edgeNoise = sampleNoise(shape, ox + 40 + x * 0.9, oy + 17 + y * 0.9) - 0.5
      let value = 0
      let angleSum = 0
      let weightSum = 0
      for (const slab of slabs) {
        const dx = (nx - slab.cx) * aspect
        const dy = ny - slab.cy
        const along = dx * slab.cos + dy * slab.sin
        const across = -dx * slab.sin + dy * slab.cos
        const halfLength = slab.half * aspect
        const u = Math.abs(along) / halfLength
        const v = Math.abs(across) / slab.thick + edgeNoise * 0.6
        const body = 1 - smoothstep(1 - softness, 1 + softness, Math.max(u, v))
        // Incompleta: un capo della lastra evapora.
        const tail = smoothstep(-1.1, 0.4, (along / halfLength) * slab.evaporate)
        const contribution = body * tail * slab.strength
        value += contribution
        angleSum += slab.angle * contribution
        weightSum += contribution
      }
      value *= 0.45 + porous * 0.85
      const d = clamp01(value)
      density[i] = d
      angleField[i] = (weightSum > 0.001 ? angleSum / weightSum : slabs[0].angle) + (porous - 0.5) * 0.16
      const sx = sampleNoise(shape, ox + 70 + x * 0.3, oy + y * 0.3) - 0.5
      const sy = sampleNoise(shape, ox + y * 0.3, oy + 90 + x * 0.3) - 0.5
      scatterX[i] = sx * 2
      scatterY[i] = sy * 2
      mass += d
      mx += d * x
      my += d * y
    }
  }
  const jitter = () => 0.82 + random() * 0.4
  return {
    variant,
    weights,
    density,
    angle: angleField,
    scatterX,
    scatterY,
    centroidX: mass > 0 ? mx / mass : fieldWidth / 2,
    centroidY: mass > 0 ? my / mass : fieldHeight / 2,
    timing: {
      latencyBeats: timing.latencyBeats,
      emergenceBeats: timing.emergenceBeats * jitter(),
      tensionBeats: timing.tensionBeats * jitter(),
      disgregationBeats: timing.disgregationBeats * jitter(),
    },
    noiseOffset: random() * NOISE_SIZE,
  }
}

function sampleField(field: Float32Array, width: number, height: number, x: number, y: number): number {
  if (x < 0 || y < 0 || x > width - 1 || y > height - 1) return 0
  const x0 = Math.min(width - 2, Math.floor(x))
  const y0 = Math.min(height - 2, Math.floor(y))
  const ax = x - x0
  const ay = y - y0
  const i = y0 * width + x0
  const top = field[i] + (field[i + 1] - field[i]) * ax
  const bottom = field[i + width] + (field[i + width + 1] - field[i + width]) * ax
  return top + (bottom - top) * ay
}

// Rampa fredda (brief §8): nero → blu notte → blu elettrico sporco → grigio
// freddo → bianco sporco appena luminoso.
const RAMP: readonly (readonly [number, number, number, number])[] = [
  [0, 0, 0, 0],
  [0.12, 9, 15, 46],
  [0.38, 40, 60, 132],
  [0.62, 118, 126, 152],
  [1, 212, 216, 228],
]
const SPARKLE = [226, 226, 255] as const

function createRamp(): Uint8Array {
  const lut = new Uint8Array(256 * 3)
  for (let index = 0; index < 256; index += 1) {
    const t = index / 255
    let k = 0
    while (k < RAMP.length - 2 && t > RAMP[k + 1][0]) k += 1
    const a = RAMP[k]
    const b = RAMP[k + 1]
    const f = clamp01((t - a[0]) / (b[0] - a[0]))
    for (let c = 0; c < 3; c += 1) lut[index * 3 + c] = Math.round(a[c + 1] + (b[c + 1] - a[c + 1]) * f)
  }
  return lut
}

export type DustVeilSize = { width: number; height: number; fieldWidth: number; fieldHeight: number }

export const DUST_VEIL_NORMAL_SIZE: DustVeilSize = { width: 640, height: 360, fieldWidth: 160, fieldHeight: 90 }
export const DUST_VEIL_LOW_SIZE: DustVeilSize = { width: 400, height: 225, fieldWidth: 100, fieldHeight: 56 }

const MAX_BEAT_STEP = 0.16
const PULSE_DECAY_BEATS = 1.6
const LANE_PX = 9
const MIGRATION = 0.62
const SCATTER_CELLS = 7
const PULL_CELLS = 3.2

export type DustVeilInput = {
  /** Avanzamento in battiti dall'ultimo frame; 0 nel silenzio. */
  beatStep: number
  musical: boolean
  beat: boolean
  beatPulse: number
  bands: BandEnergies
  profile: AppSettings['motionProfile'] | undefined
}

/** Motore puro di DUST VEIL: nessun canvas, scrive RGBA in un buffer. */
export function createDustVeilEngine(size: DustVeilSize, seed = 1) {
  const textures = createTextures(seed)
  const ramp = createRamp()
  const { fieldWidth, fieldHeight, width, height } = size
  const cells = fieldWidth * fieldHeight
  const combined = new Float32Array(cells)
  const share = new Float32Array(cells)
  const fiberCos = new Float32Array(cells)
  const fiberSin = new Float32Array(cells)
  const laneWave = new Float32Array(64)
  const smoothBands: BandEnergies = { low: 0, lowMid: 0, mid: 0, high: 0 }
  let profile: AppSettings['motionProfile'] | undefined
  let configIndex = 0
  let current = createDustVeilConfig(seed * 131 + 7, null, fieldWidth, fieldHeight, dustVeilTiming(profile), textures.shape)
  let next: Config | null = null
  let phase: DustVeilPhase = { state: 'latenza', beats: 0 }
  let musicalTime = 0
  let flowPos = 0
  let fiberTime = 0
  let pulse = 0
  let musicalNow = false
  // Direttrice obliqua della deriva interna, propria del motore: non cambia
  // alla rinascita, altrimenti tutta la grana salterebbe in un frame.
  const driftRandom = seeded(seed * 17 + 3)
  const driftAngle = (driftRandom() < 0.5 ? -1 : 1) * (0.3 + driftRandom() * 0.4) + (driftRandom() < 0.5 ? 0 : Math.PI)
  const driftCos = Math.cos(driftAngle)
  const driftSin = Math.sin(driftAngle)

  const makeNext = () => {
    configIndex += 1
    return createDustVeilConfig(
      seed * 131 + 7 + configIndex * 7919,
      current.variant,
      fieldWidth,
      fieldHeight,
      dustVeilTiming(profile),
      textures.shape,
    )
  }

  const step = (input: DustVeilInput) => {
    profile = input.profile
    musicalNow = input.musical
    const beatStep = input.musical ? Math.max(0, Math.min(MAX_BEAT_STEP, input.beatStep)) : 0
    if (input.musical) {
      const k = profile === 'techno' ? 0.06 : profile === 'ambient' ? 0.02 : 0.04
      smoothBands.low += (input.bands.low - smoothBands.low) * k
      smoothBands.lowMid += (input.bands.lowMid - smoothBands.lowMid) * k
      smoothBands.mid += (input.bands.mid - smoothBands.mid) * k
      smoothBands.high += (input.bands.high - smoothBands.high) * k * 1.5
    }
    if (input.musical && input.beat) {
      const gain = profile === 'techno' ? 0.85 : profile === 'ambient' ? 0.4 : 0.65
      pulse = Math.max(pulse, clamp01(input.beatPulse) * gain)
    } else {
      // Decadimento curvo: il beat lascia una traccia, non un colpo.
      pulse *= Math.max(0, 1 - beatStep / PULSE_DECAY_BEATS)
    }
    musicalTime += beatStep
    // Deriva interna: lowMid spinge, senza battiti è ferma.
    flowPos += beatStep * (2.2 + smoothBands.lowMid * 7)
    fiberTime += beatStep * (0.05 + smoothBands.mid * 0.25)
    const advanced = advanceDustVeilPhase(phase, beatStep, current.timing)
    if (advanced.phase.state === 'disgregazione' && !next) next = makeNext()
    if (advanced.rebirth && next) {
      // Alla fine della disgregazione la vecchia materia è tutta migrata:
      // la successiva diventa corrente già in tensione piena (4 → 2).
      current = next
      next = null
    }
    phase = advanced.phase
  }

  const lengthOf = (state: DustVeilState) => phaseLength(state, current.timing)

  /** Densità rivelata di una configurazione in una cella del campo. */
  const configDensity = (
    config: Config,
    x: number,
    y: number,
    reveal: number,
    dissolve: number,
    offsetX: number,
    offsetY: number,
    breath: number,
  ) => {
    const i = y * fieldWidth + x
    const sx = x - offsetX + config.scatterX[i] * SCATTER_CELLS * dissolve * dissolve
    const sy = y - offsetY + config.scatterY[i] * SCATTER_CELLS * dissolve * dissolve
    let d = sampleField(config.density, fieldWidth, fieldHeight, sx, sy)
    if (d <= 0.001) return 0
    const w = config.weights
    const no = config.noiseOffset
    // Sfilacciamento: il bordo si disfa e si ricuce col tempo musicale.
    const fray = sampleNoise(textures.fray, no + x * 0.42 + musicalTime * 0.21, no + y * 0.42 - musicalTime * 0.13) - 0.5
    const edge = 4 * d * (1 - d)
    const frayAmp = w.fray * (0.5 + dissolve * 0.9) * (1 - pulse * 0.6)
    // Emersione per densità: prima i nuclei, poi il resto.
    const gate = clamp01((d + reveal - 1 + fray * frayAmp * edge * 1.2) / 0.32)
    d *= gate
    // Vuoti interni (Veil Fragment soprattutto).
    if (w.voids > 0) {
      const v = sampleNoise(textures.voids, no + x * 0.33 + flowPos * 0.02, no + y * 0.33)
      d *= 1 - w.voids * smoothstep(0.48, 0.72, v)
    }
    // Disgregazione: la massa si spezza in campi di densità.
    if (dissolve > 0) {
      const b = sampleNoise(textures.breakup, no + x * 0.5, no + y * 0.5)
      d *= smoothstep(dissolve * 1.15 - 0.15, dissolve * 1.15 + 0.1, b)
    }
    return d * breath
  }

  const compose = () => {
    const state = phase.state
    const progress = phase.beats / Math.max(0.001, lengthOf(state))
    const reveal = dustVeilReveal(state, progress)
    const dissolve = state === 'disgregazione' ? smooth(clamp01(progress)) : 0
    const emerge = state === 'disgregazione' ? smooth(clamp01(progress)) : 1
    const low = smoothBands.low
    const migX = next ? (next.centroidX - current.centroidX) * MIGRATION : 0
    const migY = next ? (next.centroidY - current.centroidY) * MIGRATION : 0
    const dc = driftCos
    const ds = driftSin
    const pull = smoothBands.lowMid * PULL_CELLS
    for (let lane = 0; lane < 64; lane += 1) {
      laneWave[lane] = Math.sin(textures.lanePhase[lane] + musicalTime * 0.19 * textures.laneSpeed[lane])
    }
    const cellLane = LANE_PX / (width / fieldWidth)
    const breathGain = 0.5 + low * 0.55
    const twist = 0.12 + smoothBands.mid * 0.55
    for (let y = 0; y < fieldHeight; y += 1) {
      for (let x = 0; x < fieldWidth; x += 1) {
        const i = y * fieldWidth + x
        // Corsie oblique con fasi diverse: lowMid le tira, il quadro resta.
        const perp = -x * ds + y * dc
        const lane = Math.floor(perp / cellLane) & 63
        const tug = pull * laneWave[lane]
        const breathValue = sampleNoise(textures.breath, x * 0.3 + musicalTime * 0.06, y * 0.3 - musicalTime * 0.04)
        const breath = 0.62 + breathValue * breathGain
        const dA = configDensity(
          current, x, y, reveal, dissolve,
          migX * dissolve + dc * tug, migY * dissolve + ds * tug,
          breath,
        )
        const dB = next
          ? configDensity(
              next, x, y, dustVeilReveal('emersione', emerge), 0,
              -migX * (1 - emerge) + dc * tug, -migY * (1 - emerge) + ds * tug,
              breath,
            )
          : 0
        let d = 1 - (1 - dA) * (1 - dB)
        // Low: peso e compattezza dei nuclei.
        d = clamp01(d * (0.86 + low * 0.32) + (d - 0.45) * low * 0.45)
        // Beat: i nuclei si addensano, la periferia si contrae.
        if (pulse > 0.001) {
          const nucleus = smoothstep(0.5, 0.85, d)
          d = clamp01(d + pulse * 0.32 * nucleus * (1 - d) - pulse * 0.22 * (1 - nucleus) * d)
        }
        combined[i] = d
        const total = dA + dB
        const s = total > 0.0001 ? dB / total : 0
        share[i] = s
        const baseAngle = next ? current.angle[i] + (next.angle[i] - current.angle[i]) * s : current.angle[i]
        // Migrazione delle fibre: si riorientano per zone col tempo e col mid.
        const region = sampleNoise(textures.shape, x * 0.06 + 50, y * 0.06 + 50) - 0.5
        const angle = baseAngle + twist * region * Math.sin(fiberTime + region * 6)
        fiberCos[i] = Math.cos(angle)
        fiberSin[i] = Math.sin(angle)
      }
    }
    return { dc, ds }
  }

  const render = (pixels: Uint8ClampedArray) => {
    const { dc, ds } = compose()
    const scale = fieldWidth / width
    const scaleY = fieldHeight / height
    const wA = current.weights
    const wB = next?.weights ?? wA
    const high = musicalNow ? smoothBands.high : 0
    const tremorStep = Math.floor(musicalTime * 8)
    const tremorAmp = Math.round((0.3 + high * 0.35) * 63)
    const sparkleStep = Math.floor(musicalTime * 6)
    const sparkleLevel = musicalNow ? 255 - Math.min(4, Math.floor(high * 6)) : 256
    const jitterX = (tremorStep * 131) & GRAIN_MASK
    const jitterY = (tremorStep * 71) & GRAIN_MASK
    const { dots, jitter, fibers, laneSpeed } = textures
    const lanes = new Float32Array(64)
    for (let lane = 0; lane < 64; lane += 1) lanes[lane] = flowPos * laneSpeed[lane]
    const scarCos = Math.cos(driftAngle + 1.25)
    const scarSin = Math.sin(driftAngle + 1.25)
    for (let y = 0; y < height; y += 1) {
      const fy = y * scaleY
      const cy = Math.min(fieldHeight - 1, Math.floor(fy))
      for (let x = 0; x < width; x += 1) {
        const o = (y * width + x) * 4
        const fx = x * scale
        const D = sampleField(combined, fieldWidth, fieldHeight, fx, fy)
        if (D < 0.01) {
          pixels[o] = 0
          pixels[o + 1] = 0
          pixels[o + 2] = 0
          pixels[o + 3] = 255
          continue
        }
        const ci = cy * fieldWidth + Math.min(fieldWidth - 1, Math.floor(fx))
        const s = share[ci]
        // Deriva interna per corsie con velocità diverse.
        const perp = -x * ds + y * dc
        const shift = lanes[Math.floor(perp / LANE_PX) & 63]
        let gx = x - dc * shift
        let gy = y - ds * shift
        // Tremore granulare: micro-instabilità a passi di 1/8 di battito.
        const j = jitter[((y + jitterY) & GRAIN_MASK) * GRAIN_SIZE + ((x + jitterX) & GRAIN_MASK)]
        if ((j >> 2) < tremorAmp) {
          gx += j & 1 ? 1 : -1
          gy += j & 2 ? 1 : -1
        }
        const gxi = Math.floor(gx)
        const gyi = Math.floor(gy)
        const dotW = wA.dot + (wB.dot - wA.dot) * s
        const fiberW = wA.fiber + (wB.fiber - wA.fiber) * s
        const scarW = wA.scar + (wB.scar - wA.scar) * s
        const coverage = wA.coverage + (wB.coverage - wA.coverage) * s
        const r = dots[(gyi & GRAIN_MASK) * GRAIN_SIZE + (gxi & GRAIN_MASK)]
        const threshold = D * coverage * 255
        const dot = r < threshold ? 1 - r / threshold : 0
        const c = fiberCos[ci]
        const sn = fiberSin[ci]
        const u = Math.floor(gx * c + gy * sn)
        const v = Math.floor(-gx * sn + gy * c)
        const fiber = (fibers[(v & GRAIN_MASK) * GRAIN_SIZE + (u & GRAIN_MASK)] / 255) * D * 1.5
        let carve = 1
        let scar = 0
        if (scarW > 0.01) {
          const su = Math.floor((x * scarCos + y * scarSin) * 0.5)
          const sv = Math.floor(-x * scarSin + y * scarCos)
          const scratch = fibers[((sv + 97) & GRAIN_MASK) * GRAIN_SIZE + (su & GRAIN_MASK)] / 255
          carve = 1 - scarW * scratch * 0.85
          scar = scarW * scratch * D * D * 0.9
        }
        let light = (dotW * dot * (0.55 + D * 0.6) + fiberW * fiber) * carve + scar + D * D * 0.04
        let sparkle = 0
        if (r >= sparkleLevel && D > 0.25) {
          const flick = dots[((gyi + sparkleStep * 29) & GRAIN_MASK) * GRAIN_SIZE + ((gxi + sparkleStep * 53) & GRAIN_MASK)]
          if (flick > 200) sparkle = 0.55
        }
        light = light > 1 ? 1 : light
        const li = Math.floor(light * 255) * 3
        const accent = fiberW * fiber * 0.35
        const ar = wA.accent[0] + (wB.accent[0] - wA.accent[0]) * s
        const ag = wA.accent[1] + (wB.accent[1] - wA.accent[1]) * s
        const ab = wA.accent[2] + (wB.accent[2] - wA.accent[2]) * s
        pixels[o] = ramp[li] + ar * accent + SPARKLE[0] * sparkle
        pixels[o + 1] = ramp[li + 1] + ag * accent + SPARKLE[1] * sparkle
        pixels[o + 2] = ramp[li + 2] + ab * accent + SPARKLE[2] * sparkle
        pixels[o + 3] = 255
      }
    }
  }

  return {
    step,
    render,
    size,
    get state(): DustVeilState {
      return phase.state
    },
    get variant(): DustVeilVariant {
      return current.variant
    },
    get nextVariant(): DustVeilVariant | null {
      return next?.variant ?? null
    },
  }
}

export function createDustVeilMorphingCanvas(
  container: HTMLElement,
  rhythmSource?: () => BrainRhythmState,
) {
  const canvas = document.createElement('canvas')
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
  const ctx = canvas.getContext('2d')

  let rafId = 0
  let settings: AppSettings | null = null
  let bands: BandEnergies = { low: 0, lowMid: 0, mid: 0, high: 0 }
  let lastRenderAt = 0
  let lastMusicalPosition = rhythmSource?.().musicalPosition ?? 0
  let engine: ReturnType<typeof createDustVeilEngine> | null = null
  let engineLowPower: boolean | null = null
  let image: ImageData | null = null
  const seed = 1 + Math.floor(Math.random() * 100000)

  const render = () => {
    rafId = requestAnimationFrame(render)
    if (!ctx || !settings) return
    const now = performance.now()
    const lowPower = settings.lowPowerMode === true
    const frameMs = lowPower ? 1000 / 20 : 1000 / 30
    if (now - lastRenderAt < frameMs) return
    lastRenderAt = now
    if (!engine || engineLowPower !== lowPower) {
      engine = createDustVeilEngine(lowPower ? DUST_VEIL_LOW_SIZE : DUST_VEIL_NORMAL_SIZE, seed)
      engineLowPower = lowPower
      canvas.width = engine.size.width
      canvas.height = engine.size.height
      image = ctx.createImageData(engine.size.width, engine.size.height)
    }
    const rhythm = rhythmSource?.()
    const position = rhythm?.musicalPosition ?? lastMusicalPosition
    const musical = rhythm?.active === true
    const beatStep = musical ? Math.max(0, Math.min(MAX_BEAT_STEP, position - lastMusicalPosition)) : 0
    lastMusicalPosition = position
    engine.step({
      beatStep,
      musical,
      beat: rhythm?.beat === true,
      beatPulse: rhythm?.beatPulse ?? 0,
      bands,
      profile: settings.motionProfile,
    })
    if (!image) return
    engine.render(image.data)
    ctx.putImageData(image, 0, 0)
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
      canvas.remove()
      engine = null
      image = null
    },
  }
}
