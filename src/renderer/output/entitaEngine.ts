import type { AppSettings, BandEnergies } from '@shared/types'

// ENTITÀ — motore del morphing (PIANO-070; brief Visual
// `team/briefs/brief-entita-2026-11-28.md`, nota del Vicario
// `team/briefs/nota-vicario-entita-2026-11-28.md`).
//
// Modulo puro, senza WebGL: simula le entità energetiche (due, per
// disposizione del Capo Supremo 2026-11-28; la nota ne ammette da una a tre:
// `ENTITA_MIN_COUNT`/`ENTITA_MAX_COUNT`) che vagano nello spazio profondo. Il corpo di ogni entità È il suo reticolo
// (nota §11): una griglia di punti `rows × cols` a topologia fissa (anelli
// attorno all'asse, direttrici curve dall'apice al bordo), deformata in modo
// continuo. Le morfologie (nota §4) non sono specie: sono pesi continui di
// una sola geometria (membrana, nastro, reticolo aperto, spirale, pieghe,
// rami, asimmetria) verso cui il corpo migra lentamente, senza mai cambiare
// topologia, quindi senza stacchi.
//
// Energia finita (nota §5–6): ogni entità ha un'energia individuale
// normalizzata. La contrazione la concentra (punti più fitti e più luminosi),
// l'espansione la rarefà; le pieghe la concentrano sulle creste; la
// distensione la propaga come un'onda dall'apice al bordo, a somma nulla
// (redistribuzione, non creazione). L'estensione effettiva (raggio quadratico
// medio del reticolo rispetto a quello nominale) resta in [0,4; 1,8].
//
// Locomozione (nota §7, brief §6): nessuna traslazione imposta. La
// contrazione del bordo spinge l'entità lungo il proprio asse (getto), la
// distensione e il lowMid la fanno scivolare, la torsione la fa virare; la
// direzione cambia con inerzia verso una meta errante che non è mai un
// centro fisso. Il corpo si piega nelle virate (la coda ritarda).
//
// Musica (nota §9): low = contrazione/espansione e concentrazione; lowMid =
// propulsione, distensione, velocità; mid = torsioni, pieghe, velocità della
// metamorfosi; high = solo microattività luminosa e vibrazione locale del
// reticolo; beat = impulso corporeo (colpo di contrazione) e onda di energia;
// pressione percettiva = intensità complessiva (`activity`). Tutti i segnali
// passano dallo stesso corpo: il colpo del beat contrae il bordo, la
// contrazione spinge, la spinta piega la coda, l'onda illumina.
// Fase dell'ondulazione riallineata alla posizione musicale (Check Beatmatch).
//
// Silenzio (nota §10): nessun beat simulato, nessun colpo. Il tempo interno
// rallenta con inerzia fino a un minimo quasi fermo; velocità e attività
// calano progressivamente fino a una deriva residua molto lenta. Le entità
// non spariscono, non si congelano, e al ritorno della musica ripartono dallo
// stato raggiunto (nessun reset).
//
// Camera: fissa (nota §7). Si muovono le entità dentro il campo, mai il
// quadro.

export type Vec3 = { x: number; y: number; z: number }

export type EntitaArchetype =
  | 'membranosa'
  | 'nastriforme'
  | 'reticolare'
  | 'spiraliforme'
  | 'ripiegata'
  | 'ramificata'
  | 'asimmetrica'

export const ENTITA_ARCHETYPES: readonly EntitaArchetype[] = [
  'membranosa',
  'nastriforme',
  'reticolare',
  'spiraliforme',
  'ripiegata',
  'ramificata',
  'asimmetrica',
]

type Morph = {
  curl: number
  ribbon: number
  spiral: number
  fold: number
  branch: number
  asym: number
  lattice: number
}

const MORPH_KEYS: readonly (keyof Morph)[] = ['curl', 'ribbon', 'spiral', 'fold', 'branch', 'asym', 'lattice']

const ARCHETYPES: Record<EntitaArchetype, Morph> = {
  membranosa: { curl: 1.35, ribbon: 0, spiral: 0.05, fold: 0.2, branch: 0, asym: 0.1, lattice: 0.15 },
  nastriforme: { curl: 1.0, ribbon: 1, spiral: 0.2, fold: 0.15, branch: 0, asym: 0.15, lattice: 0.2 },
  reticolare: { curl: 1.15, ribbon: 0.1, spiral: 0.1, fold: 0.1, branch: 0.1, asym: 0.1, lattice: 1 },
  spiraliforme: { curl: 1.5, ribbon: 0.15, spiral: 1, fold: 0.1, branch: 0.2, asym: 0.2, lattice: 0.3 },
  ripiegata: { curl: 1.9, ribbon: 0, spiral: 0.1, fold: 1, branch: 0, asym: 0.2, lattice: 0.2 },
  ramificata: { curl: 1.2, ribbon: 0, spiral: 0.25, fold: 0.2, branch: 1, asym: 0.2, lattice: 0.35 },
  asimmetrica: { curl: 1.4, ribbon: 0.25, spiral: 0.1, fold: 0.35, branch: 0.15, asym: 1, lattice: 0.2 },
}

export const ENTITA_MIN_EXTENT = 0.4
export const ENTITA_MAX_EXTENT = 1.8
// Disposizione del Capo Supremo 2026-11-28: «vanno bene 2 entità».
export const ENTITA_MIN_COUNT = 2
export const ENTITA_MAX_COUNT = 2

export type EntitaLattice = { rows: number; cols: number }
export const ENTITA_LATTICE_NORMAL: EntitaLattice = { rows: 40, cols: 60 }
export const ENTITA_LATTICE_LOW: EntitaLattice = { rows: 26, cols: 38 }

/** Camera fissa del morphing: posizione sull'asse z e semiapertura verticale. */
export const ENTITA_CAMERA_Z = 10
export const ENTITA_FOV_DEG = 50
const TAN_HALF_FOV = Math.tan((ENTITA_FOV_DEG * Math.PI) / 360)

const DEPTH_NEAR = -1
const DEPTH_FAR = -6
const SILENT_LIFE_RATE = 0.05 // battiti interni al secondo nel silenzio profondo
const SILENT_DECAY_S = 6
const RESIDUAL_SPEED = 0.035 // unità/s: deriva residua nel silenzio
const MAX_SPEED = 1.6
// Attrito lungo l'asse basso (scivola a lungo), laterale più alto: la
// traiettoria segue il corpo e curva con lui, come un nuoto.
const DRAG = 0.3
const LATERAL_DRAG = 1.1
// L'impulso del getto si distribuisce in questo tempo: spinta fluida, non a scatti.
const THRUST_TAU_S = 0.8
// Le virate accelerano e rallentano con questo tempo.
const TURN_TAU_S = 0.9
// Campo vuoto: dopo questo tempo senza entità inquadrate, quelle presenti
// rientrano (anche nel silenzio, con una deriva lenta, mai un salto).
const EMPTY_FIELD_S = 4
const RETURN_SPEED = 0.3
const MAX_DT = 0.1

export type EntitaStepInput = {
  /** Secondi reali dall'ultimo passo. */
  dt: number
  /** Battiti avanzati dall'ultimo passo (0 senza ritmo attivo). */
  beatStep: number
  musicalPosition: number
  musical: boolean
  beat: boolean
  bands: BandEnergies
  /** Pressione percettiva in [0,1], `null` se il regime non è ancora risolto. */
  pressure: number | null
  profile?: AppSettings['motionProfile']
  /** Larghezza/altezza della finestra, per i margini del campo visivo. */
  aspect: number
}

export type EntitaBodyView = {
  readonly id: number
  /** Posizioni nel mondo, `rows*cols*3`. */
  readonly positions: Float32Array
  /** Luce per punto (energia locale), circa [0, 2]. */
  readonly light: Float32Array
  /** Colore per punto, rgb in [0,1], `rows*cols*3`. */
  readonly color: Float32Array
  /** Maschera fissa dei filamenti per punto, [0,1]. */
  readonly mask: Float32Array
  readonly center: Vec3
  readonly velocity: Vec3
  /** Estensione effettiva misurata rispetto a quella nominale. */
  readonly extent: number
  readonly energy: number
  readonly leaving: boolean
  readonly archetype: EntitaArchetype
}

type Profile = { kick: number; stiffness: number; smoothing: number; undulationBeats: number }

function profileOf(profile: AppSettings['motionProfile'] | undefined): Profile {
  if (profile === 'techno') return { kick: 1.2, stiffness: 1.35, smoothing: 0.14, undulationBeats: 1 }
  if (profile === 'ambient') return { kick: 0.55, stiffness: 0.7, smoothing: 0.6, undulationBeats: 4 }
  return { kick: 1, stiffness: 1, smoothing: 0.28, undulationBeats: 2 }
}

type PairState = { inRange: boolean; orbit: number; sign: number; cooldown: number; axis: Vec3 }

type Body = {
  id: number
  random: () => number
  energy: number
  nominal: number
  nominalRms: number
  temper: number
  restExtent: number
  lobes: number
  lobeOffset: number
  asymAngle: number
  foldK: number
  foldM: number
  seedPhase: number
  hueSpan: number
  saturation: number
  // spazio
  pos: Vec3
  vel: Vec3
  axis: Vec3
  b1: Vec3
  bend: Vec3
  thrust: number
  turnSpeed: number
  wanderCur: Vec3
  wanderGoal: Vec3
  wanderTimer: number
  leaving: boolean
  hiddenFor: number
  returning: boolean
  returnPoint: Vec3
  // corpo
  extentBase: number
  stroke: number
  strokeVel: number
  extentParam: number
  torsion: number
  foldPhase: number
  undAmp: number
  wavePos: number
  waveAmp: number
  morph: Morph
  morphTarget: Morph
  morphTimer: number
  archetype: EntitaArchetype
  hue: number
  hueTarget: number
  hueTimer: number
  // uscite
  positions: Float32Array
  light: Float32Array
  color: Float32Array
  mask: Float32Array
  latticeHole: Float32Array
  extent: number
}

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : Number.isFinite(value) ? value : min
}

function clamp01(value: number): number {
  return clamp(value, 0, 1)
}

function smooth(t: number): number {
  return t * t * (3 - 2 * t)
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

function hash01(n: number): number {
  let h = Math.imul((n | 0) ^ 0x9e3779b9, 0x85ebca6b)
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}

const vec = (x = 0, y = 0, z = 0): Vec3 => ({ x, y, z })
const dot = (a: Vec3, b: Vec3) => a.x * b.x + a.y * b.y + a.z * b.z
const len = (a: Vec3) => Math.sqrt(dot(a, a))
const cross = (a: Vec3, b: Vec3): Vec3 => vec(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x)

function normalize(a: Vec3, fallback: Vec3 = vec(0, 0, 1)): Vec3 {
  const l = len(a)
  return l > 1e-8 ? vec(a.x / l, a.y / l, a.z / l) : { ...fallback }
}

function randomUnit(random: () => number, zScale = 1): Vec3 {
  const theta = random() * Math.PI * 2
  const z = (random() * 2 - 1) * zScale
  const r = Math.sqrt(Math.max(0, 1 - z * z))
  return normalize(vec(r * Math.cos(theta), r * Math.sin(theta), z))
}

/** Ruota `a` verso `b` di al massimo `maxAngle` radianti. */
function rotateToward(a: Vec3, b: Vec3, maxAngle: number): Vec3 {
  const cosAngle = clamp(dot(a, b), -1, 1)
  const angle = Math.acos(cosAngle)
  if (angle < 1e-6) return { ...a }
  const t = Math.min(1, maxAngle / angle)
  let k = cross(a, b)
  if (len(k) < 1e-6) k = cross(a, Math.abs(a.x) < 0.9 ? vec(1, 0, 0) : vec(0, 1, 0))
  k = normalize(k)
  const phi = angle * t
  const c = Math.cos(phi)
  const s = Math.sin(phi)
  const kxa = cross(k, a)
  const kda = dot(k, a)
  return normalize(
    vec(
      a.x * c + kxa.x * s + k.x * kda * (1 - c),
      a.y * c + kxa.y * s + k.y * kda * (1 - c),
      a.z * c + kxa.z * s + k.z * kda * (1 - c),
    ),
  )
}

function rotateAround(a: Vec3, axis: Vec3, angle: number): Vec3 {
  const c = Math.cos(angle)
  const s = Math.sin(angle)
  const kxa = cross(axis, a)
  const kda = dot(axis, a)
  return vec(
    a.x * c + kxa.x * s + axis.x * kda * (1 - c),
    a.y * c + kxa.y * s + axis.y * kda * (1 - c),
    a.z * c + kxa.z * s + axis.z * kda * (1 - c),
  )
}

function hsvToRgb(h: number, s: number, v: number, out: Float32Array, o: number): void {
  const hh = (((h % 360) + 360) % 360) / 60
  const i = Math.floor(hh)
  const f = hh - i
  const p = v * (1 - s)
  const q = v * (1 - s * f)
  const t = v * (1 - s * (1 - f))
  let r = v
  let g = t
  let b = p
  if (i === 1) { r = q; g = v; b = p }
  else if (i === 2) { r = p; g = v; b = t }
  else if (i === 3) { r = p; g = q; b = v }
  else if (i === 4) { r = t; g = p; b = v }
  else if (i === 5) { r = v; g = p; b = q }
  out[o] = r
  out[o + 1] = g
  out[o + 2] = b
}

function hueDistance(a: number, b: number): number {
  const d = Math.abs((((a - b) % 360) + 540) % 360 - 180)
  return d
}

/** Semialtezza visibile alla profondità `z` (camera fissa). */
export function entitaHalfHeightAt(z: number): number {
  return Math.max(0.1, (ENTITA_CAMERA_Z - z) * TAN_HALF_FOV)
}

/** Vero se una sfera di raggio `radius` attorno a `center` è almeno in parte inquadrata. */
export function entitaIsVisible(center: Vec3, radius: number, aspect: number): boolean {
  if (center.z > ENTITA_CAMERA_Z - 0.5) return false
  const hh = entitaHalfHeightAt(center.z)
  const hw = hh * aspect
  return Math.abs(center.x) - radius < hw && Math.abs(center.y) - radius < hh
}

function morphFromArchetypes(a: EntitaArchetype, b: EntitaArchetype, mix: number, random: () => number): Morph {
  const out = {} as Morph
  for (const key of MORPH_KEYS) {
    const value = ARCHETYPES[a][key] * (1 - mix) + ARCHETYPES[b][key] * mix
    out[key] = key === 'curl' ? value * (0.9 + random() * 0.2) : clamp01(value * (0.85 + random() * 0.3))
  }
  return out
}

export type EntitaEngineOptions = {
  lattice: EntitaLattice
  seed: number
  aspect?: number
  /** Numero iniziale di entità (1–3); casuale se assente. */
  initialCount?: number
}

export function createEntitaEngine(options: EntitaEngineOptions) {
  const { rows, cols } = options.lattice
  const count = rows * cols
  const random = seeded(options.seed)
  const bodies: Body[] = []
  const pairs = new Map<string, PairState>()
  const smoothBands: BandEnergies = { low: 0, lowMid: 0, mid: 0, high: 0 }
  // Scratch locali per il calcolo del reticolo (coordinate nel corpo).
  const localX = new Float32Array(count)
  const localY = new Float32Array(count)
  const localH = new Float32Array(count)
  const crest = new Float32Array(count)
  let nextId = 1
  let aspect = options.aspect ?? 16 / 9
  let lifeClock = random() * 64
  let lifeRate = SILENT_LIFE_RATE
  let activity = 0
  let targetCount = clamp(options.initialCount ?? pickCount(), ENTITA_MIN_COUNT, ENTITA_MAX_COUNT)
  let compositionTimer = 64 + random() * 96
  let spawnCooldown = 0
  let sparkleStep = 0
  let emptyFor = 0

  function pickCount(): number {
    return ENTITA_MIN_COUNT + Math.floor(random() * (ENTITA_MAX_COUNT - ENTITA_MIN_COUNT + 1))
  }

  function pickArchetype(exclude: EntitaArchetype | null): EntitaArchetype {
    const pool = ENTITA_ARCHETYPES.filter((item) => item !== exclude)
    return pool[Math.floor(random() * pool.length) % pool.length]
  }

  function pickHue(): number {
    // Identità cromatiche distinte fra le entità presenti, su tutto lo spettro.
    let best = random() * 360
    let bestScore = -1
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const hue = random() * 360
      const score = bodies.reduce((min, other) => Math.min(min, hueDistance(hue, other.hue)), 360)
      if (score > bestScore) {
        best = hue
        bestScore = score
      }
    }
    return best
  }

  /**
   * Coordinate locali del reticolo (h lungo l'asse, x/y sul piano radiale)
   * per lo stato dato; restituisce il raggio quadratico medio.
   */
  function computeLocal(
    b: Body,
    morph: Morph,
    e: number,
    stroke: number,
    torsion: number,
    foldPhase: number,
    undAmp: number,
    bodyPhase: number,
  ): number {
    const radius = b.nominal * Math.pow(e, 0.85)
    // La contrazione chiude la membrana e la rende più profonda; l'espansione
    // la apre e la appiattisce: cambia la conformazione, non solo la scala.
    const phiMax = clamp(morph.curl * (1 + 0.55 * (1 - e)), 0.45, 2.75)
    const depth = 0.8 + 0.5 * (1 - e)
    const ribbonLen = b.nominal * (1.2 + 1.4 * e)
    const ribbonWid = b.nominal * 0.5 * (1.6 / (0.6 + e))
    const ribbonTwist = (0.6 + morph.spiral) * Math.PI
    let sumSq = 0
    let cx = 0
    let cy = 0
    let ch = 0
    for (let i = 0; i < rows; i += 1) {
      const v = rows > 1 ? i / (rows - 1) : 0
      const phi = v * phiMax
      const sinPhi = Math.sin(phi)
      const rimV = smooth(v)
      const strokeRadial = 1 - stroke * 0.42 * rimV
      for (let j = 0; j < cols; j += 1) {
        const k = i * cols + j
        const theta = (j / cols) * Math.PI * 2
        const cosT = Math.cos(theta)
        const sinT = Math.sin(theta)
        // Membrana.
        const r = radius * sinPhi * strokeRadial
        let x = r * cosT
        let y = r * sinT
        let h = -radius * (1 - Math.cos(phi)) * depth - stroke * 0.3 * radius * rimV
        // Nastro: sezione appiattita, torta lungo la lunghezza, ondulata.
        if (morph.ribbon > 0.001) {
          const ta = ribbonTwist * v + torsion * v
          const rx = cosT * ribbonWid
          const ry = sinT * ribbonWid * 0.12
          const sway = ribbonWid * 0.9 * undAmp * 6 * Math.sin(Math.PI * 2 * v * 1.1 - bodyPhase) * v
          const nx = rx * Math.cos(ta) - ry * Math.sin(ta) + sway
          const ny = rx * Math.sin(ta) + ry * Math.cos(ta)
          const nh = ribbonLen * (0.3 - v) * (1 - stroke * 0.25)
          const w = morph.ribbon
          x += (nx - x) * w
          y += (ny - y) * w
          h += (nh - h) * w
        }
        // Rami: lobi che si allungano verso il bordo e restano indietro.
        if (morph.branch > 0.001) {
          const lobe = Math.pow(Math.max(0, Math.cos(b.lobes * theta + b.lobeOffset)), 4)
          const gain = 1 + morph.branch * 0.9 * lobe * rimV
          x *= gain
          y *= gain
          h -= morph.branch * lobe * rimV * radius * 0.35
        }
        // Asimmetria.
        if (morph.asym > 0.001) {
          const da = theta - b.asymAngle
          const gain = 1 + morph.asym * 0.45 * Math.cos(da) * v
          x *= gain
          y *= gain
          h += morph.asym * 0.35 * radius * v * Math.sin(da)
        }
        // Pieghe e ondulazione: lungo la normale approssimata (radiale).
        const rl = Math.sqrt(x * x + y * y) || 1e-6
        const foldArg = v * b.foldK * Math.PI + theta * b.foldM + foldPhase
        const foldSin = Math.sin(foldArg)
        const fold = morph.fold * 0.2 * radius * foldSin * v
        crest[k] = morph.fold * 0.5 * Math.max(0, foldSin) * v
        const und = undAmp * radius * Math.sin(Math.PI * 2 * v * 1.3 - bodyPhase + 0.9 * Math.sin(2 * theta + b.seedPhase)) * v
        const push = fold + und
        x += (x / rl) * push
        y += (y / rl) * push
        h += fold * 0.6 + und * 0.3
        // Spirale e torsione: rotazione attorno all'asse crescente con v.
        const rot = morph.spiral * 2.2 * v + torsion * v * v
        const cr = Math.cos(rot)
        const sr = Math.sin(rot)
        const xr = x * cr - y * sr
        const yr = x * sr + y * cr
        localX[k] = xr
        localY[k] = yr
        localH[k] = h
        cx += xr
        cy += yr
        ch += h
      }
    }
    cx /= count
    cy /= count
    ch /= count
    for (let k = 0; k < count; k += 1) {
      const dx = localX[k] - cx
      const dy = localY[k] - cy
      const dh = localH[k] - ch
      sumSq += dx * dx + dy * dy + dh * dh
    }
    // Il centro del corpo è il baricentro del reticolo: niente salti di posizione.
    for (let k = 0; k < count; k += 1) {
      localX[k] -= cx
      localY[k] -= cy
      localH[k] -= ch
    }
    return Math.sqrt(sumSq / count)
  }

  function createBody(inside: boolean): Body {
    const r = seeded(Math.floor(random() * 1e9) + 1)
    // Corpi grandi (disp. Capo Supremo 2026-11-28: «deve essere più grande»).
    const nominal = 2.3 + r() * 1.0
    const archetype = pickArchetype(null)
    const axis = randomUnit(r, 0.6)
    let pos: Vec3
    let initialAxis = axis
    const z = -5 + r() * 4
    const hh = entitaHalfHeightAt(z)
    const hw = hh * aspect
    if (inside) {
      pos = vec((r() * 2 - 1) * hw * 0.55, (r() * 2 - 1) * hh * 0.5, z)
    } else {
      // Nasce fuori dal campo visivo e vi entra nuotando: nessuna comparsa.
      const side = Math.floor(r() * 4)
      const margin = nominal * 3
      pos =
        side === 0
          ? vec(-hw - margin, (r() * 2 - 1) * hh * 0.7, z)
          : side === 1
            ? vec(hw + margin, (r() * 2 - 1) * hh * 0.7, z)
            : side === 2
              ? vec((r() * 2 - 1) * hw * 0.7, -hh - margin, z)
              : vec((r() * 2 - 1) * hw * 0.7, hh + margin, z)
      const aim = vec((r() * 2 - 1) * hw * 0.5, (r() * 2 - 1) * hh * 0.5, z + (r() * 2 - 1) * 2)
      initialAxis = normalize(vec(aim.x - pos.x, aim.y - pos.y, aim.z - pos.z))
    }
    const seedAxis = Math.abs(initialAxis.x) < 0.9 ? vec(1, 0, 0) : vec(0, 1, 0)
    const b1 = normalize(cross(initialAxis, seedAxis))
    const hue = pickHue()
    const body: Body = {
      id: nextId++,
      random: r,
      energy: 0.72 + r() * 0.28,
      nominal,
      nominalRms: 1,
      temper: 0.75 + r() * 0.5,
      restExtent: 0.95 + r() * 0.3,
      lobes: 2 + Math.floor(r() * 4),
      lobeOffset: r() * Math.PI * 2,
      asymAngle: r() * Math.PI * 2,
      foldK: 2 + Math.floor(r() * 3),
      foldM: Math.floor(r() * 3),
      seedPhase: r() * Math.PI * 2,
      hueSpan: (15 + r() * 25) * (r() < 0.5 ? -1 : 1),
      saturation: 0.45 + r() * 0.3,
      pos,
      vel: inside ? vec() : vec(initialAxis.x * 0.4, initialAxis.y * 0.4, initialAxis.z * 0.4),
      axis: initialAxis,
      b1,
      bend: vec(),
      thrust: 0,
      turnSpeed: 0,
      wanderCur: { ...initialAxis },
      wanderGoal: { ...initialAxis },
      wanderTimer: 12 + r() * 28,
      leaving: false,
      hiddenFor: 0,
      returning: false,
      returnPoint: vec(),
      extentBase: 1,
      stroke: 0,
      strokeVel: 0,
      extentParam: 1,
      torsion: 0,
      foldPhase: r() * Math.PI * 2,
      undAmp: 0.025,
      wavePos: 2,
      waveAmp: 0,
      morph: morphFromArchetypes(archetype, archetype, 0, r),
      morphTarget: morphFromArchetypes(archetype, archetype, 0, r),
      morphTimer: 24 + r() * 32,
      archetype,
      hue,
      hueTarget: hue,
      hueTimer: 48 + r() * 48,
      positions: new Float32Array(count * 3),
      light: new Float32Array(count),
      color: new Float32Array(count * 3),
      mask: new Float32Array(count),
      latticeHole: new Float32Array(count),
      extent: 1,
    }
    body.extentBase = body.restExtent
    body.extentParam = body.restExtent
    // Maschera dei filamenti a macchie e trama dei vuoti reticolari: fisse
    // per entità, lisce sul reticolo (mai un wireframe uniforme).
    const pa = r() * 10
    const pb = r() * 10
    for (let i = 0; i < rows; i += 1) {
      for (let j = 0; j < cols; j += 1) {
        const k = i * cols + j
        const t = (j / cols) * Math.PI * 2
        const v = i / Math.max(1, rows - 1)
        const n =
          0.5 +
          0.3 * Math.sin(t * 2 + v * 5 + pa) * Math.cos(t * 3 - v * 3 + pb) +
          0.2 * Math.sin(t * 5 + v * 9 + pa * 2)
        body.mask[k] = smooth(clamp01((n - 0.5) / 0.3))
        body.latticeHole[k] = (i + j) % 3 === 0 ? 0 : (i * 7 + j * 3) % 5 === 0 ? 1 : 0.55
      }
    }
    body.nominalRms = computeLocal(body, ARCHETYPES.membranosa, 1, 0, 0, 0, 0, 0)
    return body
  }

  function pairKey(a: Body, b: Body): string {
    return a.id < b.id ? `${a.id}-${b.id}` : `${b.id}-${a.id}`
  }

  function updateComposition(lifeStep: number, dt: number): void {
    compositionTimer -= lifeStep
    spawnCooldown -= lifeStep
    if (compositionTimer <= 0) {
      targetCount = pickCount()
      compositionTimer = 96 + random() * 96
    }
    const present = bodies.filter((b) => !b.leaving).length
    if (present < targetCount && bodies.length < ENTITA_MAX_COUNT && spawnCooldown <= 0) {
      bodies.push(createBody(false))
      spawnCooldown = 8
    } else if (present > targetCount && present > 1 && bodies.every((b) => !b.leaving)) {
      const candidate = bodies[Math.floor(random() * bodies.length) % bodies.length]
      candidate.leaving = true
      candidate.wanderTimer = 0
    }
    // Un'entità esce di scena solo quando è già fuori dal campo visivo.
    for (let index = bodies.length - 1; index >= 0; index -= 1) {
      const b = bodies[index]
      if (!b.leaving) continue
      const visible = entitaIsVisible(b.pos, b.nominal * ENTITA_MAX_EXTENT * 1.8, aspect)
      b.hiddenFor = visible ? 0 : b.hiddenFor + dt
      if (b.hiddenFor > 1.5 && bodies.length > 1) {
        bodies.splice(index, 1)
        for (const key of [...pairs.keys()]) {
          if (key.split('-').includes(String(b.id))) pairs.delete(key)
        }
      }
    }
  }

  function step(input: EntitaStepInput): void {
    const dt = clamp(input.dt, 0, MAX_DT)
    aspect = input.aspect > 0 ? input.aspect : aspect
    const profile = profileOf(input.profile)
    const musical = input.musical === true
    const beatStep = musical ? Math.max(0, input.beatStep) : 0
    // Bande lisciate per profilo (ambient più continuo, techno più pronto).
    const alpha = 1 - Math.exp(-dt / profile.smoothing)
    for (const key of ['low', 'lowMid', 'mid', 'high'] as const) {
      const target = musical ? clamp01(input.bands[key] ?? 0) : 0
      smoothBands[key] += (target - smoothBands[key]) * alpha
    }
    const { low, lowMid, mid, high } = smoothBands
    // Attività complessiva (regime percettivo): sale presto, cala piano.
    const pressure =
      input.pressure === null || !Number.isFinite(input.pressure)
        ? clamp01((low + lowMid + mid) * 0.9)
        : clamp01(input.pressure)
    const activityTarget = musical ? 0.45 + 0.55 * pressure : 0
    const activityTau = activityTarget > activity ? 1.5 : 7
    activity += (activityTarget - activity) * (1 - Math.exp(-dt / activityTau))
    // Tempo interno: in musica avanza a battiti; nel silenzio rallenta con
    // inerzia fino a un minimo quasi fermo (nessun beat simulato).
    if (musical && dt > 0) {
      lifeRate = beatStep / dt
    } else {
      lifeRate += (SILENT_LIFE_RATE - lifeRate) * (1 - Math.exp(-dt / SILENT_DECAY_S))
    }
    let lifeStep = musical ? beatStep : lifeRate * dt
    lifeClock += lifeStep
    if (musical) {
      // Fase riallineata al beat (Check Beatmatch), con correzione morbida.
      const cycle = profile.undulationBeats
      const error = (((input.musicalPosition - lifeClock) % cycle) + cycle * 1.5) % cycle - cycle * 0.5
      const correction = error * Math.min(1, dt * 1.5)
      lifeClock += correction
      lifeStep = Math.max(0, lifeStep + correction)
    }
    const bodyPhase = (Math.PI * 2 * lifeClock) / profile.undulationBeats
    if (musical) sparkleStep = Math.floor(input.musicalPosition * 8)

    if (bodies.length === 0) {
      const initial = clamp(Math.round(targetCount), ENTITA_MIN_COUNT, ENTITA_MAX_COUNT)
      for (let index = 0; index < initial; index += 1) bodies.push(createBody(true))
    }
    updateComposition(lifeStep, dt)
    // Campo vuoto troppo a lungo: le entità presenti rientrano verso un punto
    // interno scelto a caso (mai un centro fisso).
    const anyVisible = bodies.some((b) => !b.leaving && entitaIsVisible(b.pos, b.nominal * 0.5, aspect))
    emptyFor = anyVisible ? 0 : emptyFor + dt
    for (const b of bodies) {
      if (b.returning && entitaIsVisible(b.pos, -b.nominal * 0.5, aspect)) b.returning = false
      if (!b.returning && !b.leaving && emptyFor > EMPTY_FIELD_S) {
        const z = clamp(b.pos.z, -5, -1)
        const hh = entitaHalfHeightAt(z)
        b.returning = true
        b.returnPoint = vec((random() * 2 - 1) * hh * aspect * 0.5, (random() * 2 - 1) * hh * 0.5, z)
      }
    }

    // Interazioni a coppie: avvicinamento, orbita temporanea, attraversamento.
    const steerOf = new Map<number, Vec3>()
    for (const b of bodies) steerOf.set(b.id, vec())
    for (let a = 0; a < bodies.length; a += 1) {
      for (let c = a + 1; c < bodies.length; c += 1) {
        const A = bodies[a]
        const B = bodies[c]
        const key = pairKey(A, B)
        let pair = pairs.get(key)
        if (!pair) {
          pair = { inRange: false, orbit: 0, sign: 1, cooldown: 0, axis: randomUnit(random) }
          pairs.set(key, pair)
        }
        const delta = vec(B.pos.x - A.pos.x, B.pos.y - A.pos.y, B.pos.z - A.pos.z)
        const d = len(delta) || 1e-6
        const reach = (A.nominal + B.nominal) * 2.2
        const inRange = d < reach
        pair.cooldown -= lifeStep
        if (inRange && !pair.inRange && pair.cooldown <= 0 && random() < 0.55) {
          pair.orbit = 10 + random() * 18
          pair.sign = random() < 0.5 ? -1 : 1
          pair.axis = normalize(cross(delta, randomUnit(random)))
        }
        pair.inRange = inRange
        if (pair.orbit > 0) {
          pair.orbit -= lifeStep
          if (pair.orbit <= 0 || !inRange) {
            pair.orbit = 0
            pair.cooldown = 30
          } else {
            const dir = vec(delta.x / d, delta.y / d, delta.z / d)
            const tangent = normalize(cross(pair.axis, dir))
            const pref = (A.nominal + B.nominal) * 0.9
            const radial = clamp((d - pref) / pref, -1, 1) * 0.6
            const sa = steerOf.get(A.id)!
            const sb = steerOf.get(B.id)!
            sa.x += tangent.x * 1.2 * pair.sign + dir.x * radial
            sa.y += tangent.y * 1.2 * pair.sign + dir.y * radial
            sa.z += tangent.z * 1.2 * pair.sign + dir.z * radial
            sb.x -= tangent.x * 1.2 * pair.sign + dir.x * radial
            sb.y -= tangent.y * 1.2 * pair.sign + dir.y * radial
            sb.z -= tangent.z * 1.2 * pair.sign + dir.z * radial
          }
        }
      }
    }

    for (const b of bodies) {
      stepBody(b, {
        dt, lifeStep, musical, beat: input.beat === true && musical, low, lowMid, mid,
        profile, steer: steerOf.get(b.id)!,
      })
    }
    for (const b of bodies) buildBody(b, bodyPhase, musical ? high : 0)
  }

  function stepBody(
    b: Body,
    ctx: {
      dt: number
      lifeStep: number
      musical: boolean
      beat: boolean
      low: number
      lowMid: number
      mid: number
      profile: Profile
      steer: Vec3
    },
  ): void {
    const { dt, lifeStep, low, lowMid, mid, profile } = ctx
    const A = activity
    // Estensione di base: il low concentra, il riposo distende.
    const extentTarget = b.restExtent - (b.restExtent - 0.62) * low * A * b.temper
    const extentTau = ctx.musical ? 1.2 : 6
    b.extentBase += (extentTarget - b.extentBase) * (1 - Math.exp(-dt / extentTau))
    // Impulso corporeo sul beat: colpo di contrazione e onda di energia.
    if (ctx.beat) {
      b.strokeVel += 3.2 * profile.kick * (0.35 + 0.9 * low) * A * b.temper
      b.wavePos = 0
      b.waveAmp = Math.min(1.1, b.waveAmp * 0.4 + (0.45 + 0.6 * low) * A)
    }
    // Molla elastica della contrazione: il lowMid accelera la distensione;
    // leggermente sottosmorzata, quindi la distensione oltrepassa il riposo.
    const stiffness = (14 + 22 * lowMid) * profile.stiffness
    const damping = 2 * Math.sqrt(stiffness) * 0.72
    const substeps = Math.max(1, Math.ceil(dt / (1 / 120)))
    const h = dt / substeps
    let jet = 0
    for (let s = 0; s < substeps; s += 1) {
      b.strokeVel += (-stiffness * b.stroke - damping * b.strokeVel) * h
      b.stroke = clamp(b.stroke + b.strokeVel * h, -0.35, 1)
      // Il bordo che si chiude spinge l'entità in avanti (getto).
      if (b.strokeVel > 0) jet += b.strokeVel * h
    }
    b.extentParam = clamp(b.extentBase - b.stroke * 0.6, 0.42, 1.75)
    // Torsione, pieghe, ondulazione: mid e lowMid, scalati dall'attività.
    const twistAmp = A * (0.2 + 1.1 * mid) * b.temper
    b.torsion = twistAmp * Math.sin(b.foldPhase * 0.7 + b.seedPhase) + 0.08 * Math.sin(b.seedPhase)
    b.foldPhase += lifeStep * Math.PI * (0.3 + mid * A)
    b.undAmp = 0.025 + A * (0.05 + 0.06 * lowMid)
    b.wavePos += lifeStep * (0.9 + 0.8 * lowMid)
    b.waveAmp *= Math.exp(-lifeStep * 1.2 - dt * 0.8)
    // Metamorfosi: il corpo migra verso una nuova configurazione; il mid la
    // accelera. Mai la stessa morfologia due volte di seguito.
    b.morphTimer -= lifeStep * (0.6 + mid)
    if (b.morphTimer <= 0) {
      const next = pickArchetype(b.archetype)
      const second = pickArchetype(next)
      b.morphTarget = morphFromArchetypes(next, second, b.random() * 0.35, b.random)
      b.archetype = next
      b.morphTimer = 24 + b.random() * 32
    }
    const morphRate = 1 - Math.exp(-lifeStep * (0.015 + 0.06 * mid * A + 0.01))
    for (const key of MORPH_KEYS) b.morph[key] += (b.morphTarget[key] - b.morph[key]) * morphRate
    // Colore: identità che varia lentamente, mai a scatti.
    b.hueTimer -= lifeStep
    if (b.hueTimer <= 0) {
      b.hueTarget = b.hue + (b.random() * 2 - 1) * 70
      b.hueTimer = 48 + b.random() * 48
    }
    b.hue += (b.hueTarget - b.hue) * (1 - Math.exp(-lifeStep * 0.03))

    // Meta errante: nessun centro fisso, a volte verso un'altra entità.
    b.wanderTimer -= lifeStep
    if (b.wanderTimer <= 0) {
      b.wanderTimer = 12 + b.random() * 28
      const others = bodies.filter((o) => o !== b)
      if (b.leaving) {
        const out = vec(b.pos.x, b.pos.y, 0)
        b.wanderGoal = normalize(len(out) > 0.5 ? out : randomUnit(b.random, 0), vec(1, 0, 0))
      } else if (others.length > 0 && b.random() < 0.25) {
        const o = others[Math.floor(b.random() * others.length) % others.length]
        b.wanderGoal = normalize(vec(o.pos.x - b.pos.x, o.pos.y - b.pos.y, o.pos.z - b.pos.z))
      } else {
        b.wanderGoal = randomUnit(b.random, 0.3)
      }
    }
    b.wanderCur = normalize(
      vec(
        b.wanderCur.x + (b.wanderGoal.x - b.wanderCur.x) * (1 - Math.exp(-lifeStep * 0.15)),
        b.wanderCur.y + (b.wanderGoal.y - b.wanderCur.y) * (1 - Math.exp(-lifeStep * 0.15)),
        b.wanderCur.z + (b.wanderGoal.z - b.wanderCur.z) * (1 - Math.exp(-lifeStep * 0.15)),
      ),
      b.axis,
    )
    // Margini morbidi: può uscire dal campo per un po', poi rientra.
    const steer = { ...ctx.steer }
    if (!b.leaving) {
      const hh = entitaHalfHeightAt(b.pos.z)
      const hw = hh * aspect
      // Margini in proporzione al corpo: un corpo grande vira prima, così
      // resta nel campo e lo attraversa invece di sostare sui bordi.
      const edgeX = Math.max(hw * 0.25, hw - b.nominal * 2.2)
      const edgeY = Math.max(hh * 0.25, hh - b.nominal * 1.8)
      const ex = Math.abs(b.pos.x) - edgeX
      const ey = Math.abs(b.pos.y) - edgeY
      if (ex > 0) steer.x -= Math.sign(b.pos.x) * clamp(ex / (b.nominal * 1.5), 0, 1) * 3
      if (ey > 0) steer.y -= Math.sign(b.pos.y) * clamp(ey / (b.nominal * 1.5), 0, 1) * 3
    }
    if (b.returning) {
      const back = normalize(vec(b.returnPoint.x - b.pos.x, b.returnPoint.y - b.pos.y, b.returnPoint.z - b.pos.z))
      steer.x += back.x * 4
      steer.y += back.y * 4
      steer.z += back.z * 4
    }
    if (b.pos.z < DEPTH_FAR) steer.z += clamp((DEPTH_FAR - b.pos.z) / 3, 0, 1) * 2.5
    if (b.pos.z > DEPTH_NEAR) steer.z -= clamp((b.pos.z - DEPTH_NEAR) / 2, 0, 1) * 3
    const desired = normalize(
      vec(b.wanderCur.x + steer.x, b.wanderCur.y + steer.y, b.wanderCur.z + steer.z),
      b.axis,
    )
    // Virata graduale: la torsione (mid) la rende più pronta.
    const turnRate = 0.03 + A * (0.3 + 0.7 * mid) + (b.leaving ? 0.15 : 0) + (b.returning ? 0.4 : 0)
    const prevAxis = b.axis
    // La velocità di virata sale e scende con morbidezza: niente sterzate.
    const turnAngle = Math.acos(clamp(dot(b.axis, desired), -1, 1))
    const turnTarget = Math.min(turnRate, turnAngle * 0.8)
    b.turnSpeed += (turnTarget - b.turnSpeed) * (1 - Math.exp(-dt / TURN_TAU_S))
    b.axis = rotateToward(b.axis, desired, b.turnSpeed * dt)
    // La coda ritarda nelle virate: il corpo si piega.
    if (dt > 0) {
      const bendTarget = vec(
        ((prevAxis.x - b.axis.x) / dt) * 1.4,
        ((prevAxis.y - b.axis.y) / dt) * 1.4,
        ((prevAxis.z - b.axis.z) / dt) * 1.4,
      )
      const k = 1 - Math.exp(-dt / 0.5)
      b.bend = vec(b.bend.x + (bendTarget.x - b.bend.x) * k, b.bend.y + (bendTarget.y - b.bend.y) * k, b.bend.z + (bendTarget.z - b.bend.z) * k)
      const bl = len(b.bend)
      if (bl > 0.8) b.bend = vec((b.bend.x / bl) * 0.8, (b.bend.y / bl) * 0.8, (b.bend.z / bl) * 0.8)
    }
    // Rollio lento attorno al proprio asse con la torsione.
    b.b1 = normalize(vec(b.b1.x - b.axis.x * dot(b.axis, b.b1), b.b1.y - b.axis.y * dot(b.axis, b.b1), b.b1.z - b.axis.z * dot(b.axis, b.b1)), vec(1, 0, 0))
    b.b1 = normalize(rotateAround(b.b1, b.axis, A * 0.15 * mid * dt))

    // Locomozione: getto della contrazione + scivolamento del lowMid.
    // Il getto carica una spinta che si scarica in ~0,8 s: il corpo scivola.
    b.thrust += jet * 0.16 * (0.6 + 0.8 * lowMid) * b.nominal
    const release = 1 - Math.exp(-dt / THRUST_TAU_S)
    const push = b.thrust * release
    b.thrust -= push
    const cruise = A * (0.1 + 0.3 * lowMid) * 0.3 * b.nominal
    b.vel.x += b.axis.x * (push + cruise * dt)
    b.vel.y += b.axis.y * (push + cruise * dt)
    b.vel.z += b.axis.z * (push + cruise * dt)
    // Attrito anisotropo: lungo l'asse scivola, di lato si smorza.
    const along = dot(b.vel, b.axis)
    const alongK = Math.exp(-dt * DRAG)
    const lateralK = Math.exp(-dt * LATERAL_DRAG)
    b.vel = vec(
      b.axis.x * along * alongK + (b.vel.x - b.axis.x * along) * lateralK,
      b.axis.y * along * alongK + (b.vel.y - b.axis.y * along) * lateralK,
      b.axis.z * along * alongK + (b.vel.z - b.axis.z * along) * lateralK,
    )
    let speed = len(b.vel)
    const floor = b.returning ? RETURN_SPEED : RESIDUAL_SPEED
    if (speed < floor) {
      // Deriva residua: l'inerzia non si spegne mai del tutto. Chi rientra in
      // un campo vuoto deriva lungo il proprio asse, che vira verso l'interno.
      const dir = b.returning ? b.axis : speed > 1e-5 ? vec(b.vel.x / speed, b.vel.y / speed, b.vel.z / speed) : b.axis
      const target = speed + (floor - speed) * (1 - Math.exp(-dt / 4))
      b.vel = vec(dir.x * target, dir.y * target, dir.z * target)
      speed = target
    }
    if (speed > MAX_SPEED) {
      b.vel = vec((b.vel.x / speed) * MAX_SPEED, (b.vel.y / speed) * MAX_SPEED, (b.vel.z / speed) * MAX_SPEED)
    }
    b.pos = vec(b.pos.x + b.vel.x * dt, b.pos.y + b.vel.y * dt, b.pos.z + b.vel.z * dt)
  }

  function buildBody(b: Body, bodyPhase: number, high: number): void {
    const rms = computeLocal(
      b, b.morph, b.extentParam, b.stroke, b.torsion, b.foldPhase, b.undAmp, bodyPhase + b.seedPhase,
    )
    // Limiti strutturali (nota §6) sull'estensione effettiva misurata.
    let measured = rms / b.nominalRms
    let correction = 1
    if (measured > ENTITA_MAX_EXTENT) correction = ENTITA_MAX_EXTENT / measured
    else if (measured < ENTITA_MIN_EXTENT) correction = ENTITA_MIN_EXTENT / measured
    measured *= correction
    b.extent = measured
    const axis = b.axis
    const b1 = b.b1
    const b2 = cross(axis, b1)
    // Energia: la contrazione concentra, l'espansione rarefà.
    const concentration = b.energy * Math.pow(1 / Math.max(0.3, measured), 0.75)
    // Onda di distensione a somma nulla lungo le direttrici.
    let meanWave = 0
    const waveRow = new Float32Array(rows)
    for (let i = 0; i < rows; i += 1) {
      const v = i / Math.max(1, rows - 1)
      const g = (v - b.wavePos) / 0.13
      waveRow[i] = b.waveAmp * Math.exp(-g * g)
      meanWave += waveRow[i]
    }
    meanWave /= rows
    let meanCrest = 0
    for (let k = 0; k < count; k += 1) meanCrest += crest[k]
    meanCrest /= count
    const others = bodies.filter((o) => o !== b)
    const vibration = high * 0.012 * b.nominal
    const sparkleChance = high * 0.06
    const morph = b.morph
    for (let i = 0; i < rows; i += 1) {
      const v = i / Math.max(1, rows - 1)
      const region = 0.5 + 0.5 * Math.pow(1 - v, 1.4)
      const tail = v * v
      for (let j = 0; j < cols; j += 1) {
        const k = i * cols + j
        const lx = localX[k] * correction
        const ly = localY[k] * correction
        const lh = localH[k] * correction
        let px = b.pos.x + axis.x * lh + b1.x * lx + b2.x * ly + b.bend.x * tail * b.nominal
        let py = b.pos.y + axis.y * lh + b1.y * lx + b2.y * ly + b.bend.y * tail * b.nominal
        let pz = b.pos.z + axis.z * lh + b1.z * lx + b2.z * ly + b.bend.z * tail * b.nominal
        let field = 0
        // Campi energetici delle altre entità: il reticolo si protende verso
        // di loro e si illumina; nessuna collisione, possono attraversarsi.
        for (const o of others) {
          const dx = o.pos.x - px
          const dy = o.pos.y - py
          const dz = o.pos.z - pz
          const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6
          const reach = (o.nominal * o.extent + b.nominal) * 1.1
          const f = Math.exp(-(d / reach) * (d / reach))
          if (f < 0.01) continue
          const pull = f * 0.25 * b.nominal
          px += (dx / d) * pull
          py += (dy / d) * pull
          pz += (dz / d) * pull
          field += f
        }
        if (vibration > 0) {
          const hv = hash01(k * 31 + sparkleStep * 7919 + b.id * 101)
          const hw = hash01(k * 17 + sparkleStep * 104729 + b.id * 37)
          px += (hv - 0.5) * vibration
          py += (hw - 0.5) * vibration
        }
        const o3 = k * 3
        b.positions[o3] = px
        b.positions[o3 + 1] = py
        b.positions[o3 + 2] = pz
        const lattice = 1 - morph.lattice * 0.55 * b.latticeHole[k]
        let light =
          concentration * region * (1 + crest[k] - meanCrest) * (1 + waveRow[i] - meanWave) * lattice * (1 + field * 0.35)
        if (sparkleChance > 0 && hash01(k * 13 + sparkleStep * 6151 + b.id * 7) < sparkleChance) {
          light += 0.6 * b.energy
        }
        b.light[k] = Math.max(0, light)
        // Colore: l'energia alta tende al bianco, la periferia scivola di
        // tinta entro una campata limitata (mai arcobaleno).
        const hue = b.hue + b.hueSpan * (v - 0.5) + crest[k] * 8
        const sat = b.saturation * (0.55 + 0.45 * v) * (1 - 0.35 * Math.min(1, waveRow[i] + field * 0.3))
        hsvToRgb(hue, clamp01(sat), 1, b.color, o3)
      }
    }
  }

  const views = (): EntitaBodyView[] =>
    bodies.map((b) => ({
      id: b.id,
      positions: b.positions,
      light: b.light,
      color: b.color,
      mask: b.mask,
      center: { ...b.pos },
      velocity: { ...b.vel },
      extent: b.extent,
      energy: b.energy,
      leaving: b.leaving,
      archetype: b.archetype,
    }))

  return {
    step,
    get bodies(): EntitaBodyView[] {
      return views()
    },
    get count(): number {
      return bodies.length
    },
    get targetCount(): number {
      return targetCount
    },
    get activity(): number {
      return activity
    },
    get lifeClock(): number {
      return lifeClock
    },
    lattice: { rows, cols } as EntitaLattice,
    pointsPerBody: count,
  }
}

export type EntitaEngine = ReturnType<typeof createEntitaEngine>
