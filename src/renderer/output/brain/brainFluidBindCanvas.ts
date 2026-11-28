import type { AppSettings, BandEnergies, MotionProfile } from '@shared/types'
import type { BrainRendererPluginContext } from './brainRendererPlugin'
import { calculateRhythmicAccent, type BrainRhythmState } from './brainRhythm'
import type { BrainSceneRendererController } from './brainSvgScene'
import type { BrainBioPerceptionState } from './brainBioPerception'
import { brainBioLocalMotionScale } from './brainBioVisualResponse'
import { brainLog, brainWarn } from './brainLog'
import { brainPerformanceMetrics } from './brainPerformanceMetrics'

// FLUID BIND — primo gate (PIANO-066; specifica Visual e nota del Vicario in
// team/briefs/brief-fluid-bind-2026-11-21.md e
// team/briefs/nota-vicario-avvio-fluid-bind-2026-11-21.md).
//
// «Le forme presenti nel raster stabiliscono relazioni attraverso materia
// fluida che nasce dai loro stessi bordi e modifica le regioni collegate.»
//
// Preparazione, UNA volta per raster: griglia di celle → gruppi di colore →
// regioni connesse → poche regioni salienti → pochi legami fra regioni
// separate da un vuoto reale. I punti di attacco sono le celle di bordo più
// vicine fra le due regioni: dipendono solo dal raster, quindi sono stabili.
// Ogni legame è un FASCIO di filamenti, ciascuno con il proprio attacco sul
// bordo affacciato (collaudo del Capo Supremo, 2026-11-21: «molte più parti
// devono muoversi all'unisono e con tempi diversi»). La materia è una goccia
// sfumata nel colore locale della regione, timbrata lungo una spina curva,
// con il colore che migra da A a B: NON si copiano i pixel della figura
// (stesso collaudo: «il fluido non deve replicare dei pattern della figura
// che allunga»). Non c'è una linea disegnata.
//
// Le regioni reagiscono: a ogni attacco il bordo si protende verso l'altra
// regione, si gonfia quando un impulso arriva e si contrae quando parte.
//
// Audio (direzioni da sperimentare, nota del Vicario §3, non mapping
// universali): low → spessore e collo del ponte (viscosità); lowMid →
// crescita del ponte e nascita dei legami; beat → impulso su TUTTI i
// filamenti dei legami chiusi nello stesso istante, ciascuno con il proprio
// ritardo e la propria durata, da una massa all'altra; mid → nervosismo della membrana
// che si assesta; high → piccole scariche sul ponte, contenute. Pressione
// percettiva (scala lenta) → tensione: curvatura, collo, densità dei legami.
//
// Silenzio: crescita, tensione e inviluppi lenti non avanzano; gli inviluppi
// brevi decadono; un impulso già partito finisce il suo tragitto (nota del
// Vicario §4) e poi nulla si ridisegna. La struttura raggiunta resta.
//
// Autonomia (agents.md): segmentazione, salienza, legami e tarature vivono
// solo qui. Non importare analisi di altri renderer.
// Check Camera: il raster di base è disegnato sempre fermo; ogni movimento è
// locale ai ponti e ai loro attacchi.

const NORMAL_WIDTH = 480
const NORMAL_HEIGHT = 270
const LOW_POWER_WIDTH = 320
const LOW_POWER_HEIGHT = 180
const GRID_COLUMNS = 80
const GRID_ROWS = 45
const CLUSTER_COUNT = 8
const KMEANS_ITERATIONS = 8

// Regioni: quota di celle della griglia.
const MIN_REGION_AREA = 0.004
const MAX_REGION_AREA = 0.22
const MIN_REGION_CONTRAST = 0.07
const MAX_CANDIDATES = 10
/** Una regione che tocca due o più lati del quadro è trattata come fondo. */
const MAX_FRAME_SIDES = 1
/**
 * Una striscia sottile (orizzonte, colonna di parete, cornice) non ha una
 * massa da cui far nascere materia. Misurato su 24 raster di
 * `dream-images/` (2026-11-21): figure in piedi 2,7–4,1; strisce di
 * orizzonte, colonne e cornici 5,8–37.
 */
const MAX_ELONGATION = 5

// Legami: distanze in celle (le celle sono quadrate a 480×270 e 320×180).
// Sotto i 4,5 celle (~27 px a 480) il ponte si legge come una goccia, non
// come una relazione (prima resa reale, 2026-11-21).
const MIN_GAP_CELLS = 4.5
const MAX_GAP_SHARE = 0.32
const PREFERRED_GAP_SHARE = 0.13
const MAX_BOND_DEGREE = 3
/**
 * La materia attraversa il vuoto (specifica §45): fra i due attacchi non ci
 * deve essere un bordo netto, cioè un salto di colore fra celle vicine
 * lungo il tragitto. Prima resa reale (2026-11-21): senza questo vincolo un
 * ponte passava sopra una testa e la copriva. Una sola zona (componente)
 * era troppo severo: il raggruppamento spezza anche un cielo sfumato.
 */
const VOID_EDGE_JUMP = 0.12
export const FLUID_BIND_MAX_BONDS = 5
export const FLUID_BIND_LOW_POWER_MAX_BONDS = 3
/** Filamenti per legame (il primo è il legame stesso). */
export const FLUID_BIND_STRANDS = 5
export const FLUID_BIND_LOW_POWER_STRANDS = 3
/** Scarto perpendicolare fra gli attacchi dei filamenti, in celle. */
const STRAND_SPACING_CELLS = 1.5
/**
 * Un filamento che ha entrambi gli attacchi così vicini a quelli di un altro
 * lo duplica e si scarta. Uno solo in comune è ammesso: su una regione
 * piccola più filamenti partono dallo stesso punto e si aprono a ventaglio
 * verso l'altra (prima resa, 2026-11-21: con il vincolo su un solo capo
 * restavano 101 filamenti su 240).
 */
const STRAND_MIN_SEPARATION_CELLS = 1.2
const STRAND_WEIGHTS = [1, 0.7, 0.7, 0.5, 0.5]
/** Ritardo massimo di un filamento rispetto al colpo, in battiti. */
const STRAND_MAX_DELAY_BEATS = 0.5

const SILENCE_ENERGY = 0.008
// Soglie dei transienti già verificate dal vivo su CUT-OUT (collaudo
// 2026-11-10: il transiente massimo misurato era 0,311).
const TRANSIENT_FIRE = 0.18
const TRANSIENT_REARM = 0.07
const BEAT_MIN_ACCENT = 0.25

// Tempo, per profilo di movimento.
const GROWTH_BEATS = 10
const BEAT_GROWTH_PUSH = 0.04
const PROFILE_GROWTH: Record<MotionProfile, number> = { dub: 1, techno: 1.15, ambient: 0.7 }
const PROFILE_PULSE_BEATS: Record<MotionProfile, number> = { dub: 1.2, techno: 0.8, ambient: 1.7 }
const PROFILE_TREMOR_MS: Record<MotionProfile, number> = { dub: 220, techno: 160, ambient: 320 }
const SPARK_DECAY_MS = 90
const STIFF_DECAY_MS = 220
const MAX_PULSES_PER_STRAND = 2
const PULSE_ARRIVAL = 0.85
const TENSION_TAU_MS = 4_000
/** Il legame successivo nasce solo quando il precedente è già avviato. */
const NEXT_BIRTH_GROWTH = 0.6
/** Sopra questa tensione si possono avere tutti i legami preparati. */
const DENSE_TENSION = 0.55

// Forma del ponte (in pixel della tela interna a 480 di larghezza; scalati).
const SAG_SHARE = 0.32
const TREMOR_PX = 5
const NECK_BASE_PX = 1.1
const NECK_LOW_PX = 5
const END_WIDTH_SHARE = 0.5
const PULSE_SIGMA = 0.07
// Prima resa reale (2026-11-21): con 0,55 / 0,7 / 0,35 l'arrivo
// dell'impulso si leggeva come una palla sfocata (un blob).
const PULSE_SWELL = 0.35
const PULSE_CARRY = 0.45
const PULSE_GLOW = 0.22
const STAMP_STEP_RATIO = 0.3
/**
 * Quanto la curva di un filamento secondario è attratta dal collo del
 * principale: i filamenti partono da punti diversi del bordo e si
 * stringono verso il centro. Paralleli si leggevano come righe di
 * velocità (prima resa del fascio, 2026-11-21).
 */
const HUB_PULL = 0.75
const LIGHT_STAMP_STEP_RATIO = 0.8
const NORMAL_FRAME_MS = 1_000 / 30
const LIGHT_FRAME_MS = 1_000 / 20
const NORMAL_SPARKS = 6
const LIGHT_SPARKS = 3
const SPRITE_SIZE = 32

export type FluidBindPoint = { x: number; y: number }
export type FluidBindRgb = readonly [number, number, number]

export type FluidBindRegion = {
  /** Indice della componente connessa nella griglia. */
  component: number
  cells: number
  area: number
  centroid: FluidBindPoint
  color: FluidBindRgb
  contrast: number
  salience: number
  /** Rapporto fra asse maggiore e minore (momenti secondi delle celle). */
  elongation: number
  border: number[]
}

export type FluidBindSegmentation = {
  columns: number
  rows: number
  components: Int32Array
  /** Colore medio di ogni cella, RGB 0..255. */
  cellColors: Float32Array
  regions: FluidBindRegion[]
}

export type FluidBindBond = {
  /** Indici in `segmentation.regions`. */
  a: number
  b: number
  /** Celle di bordo affacciate, in coordinate di cella (centro). */
  attachA: FluidBindPoint
  attachB: FluidBindPoint
  gap: number
  /** Verso e quota della curvatura preferita, da −1 a 1, mai sotto 0,35. */
  sag: number
}

/** Un filamento del fascio di un legame, in coordinate di cella. */
export type FluidBindStrand = {
  attachA: FluidBindPoint
  attachB: FluidBindPoint
  /** Spessore relativo al filamento principale. */
  weight: number
  /** Ritardo proprio rispetto all'evento, in battiti (0 per il principale). */
  delayBeats: number
  /** Durata propria dell'impulso rispetto a quella del profilo. */
  durationFactor: number
  /** Curvatura propria, dello stesso verso del legame. */
  sag: number
}

export type FluidBindPulse = {
  from: 0 | 1
  strength: number
  elapsedMs: number
  /** Attesa prima di partire: il tempo proprio del filamento. */
  delayMs: number
  durationMs: number
  departed: boolean
  arrived: boolean
}

export type FluidBindStrandState = {
  pulses: FluidBindPulse[]
  /** Gonfiore all'arrivo di un impulso, per estremo (A, B). */
  swell: [number, number]
  /** Contrazione alla partenza di un impulso, per estremo. */
  contraction: [number, number]
  /** Breve irrigidimento del filamento sul colpo. */
  stiff: number
}

export type FluidBindBondState = {
  born: boolean
  growth: number
  strands: FluidBindStrandState[]
}

export type FluidBindState = {
  seed: number
  bonds: FluidBindBondState[]
  lastBeatIndex: number | null
  transientArmed: { lowMid: boolean; mid: boolean; high: boolean }
  low: number
  lowMid: number
  tension: number
  tremor: number
  tremorSeed: number
  spark: number
  sparkSeed: number
  eventCount: number
  pulseCount: number
  births: number
}

export type FluidBindInput = {
  bands: BandEnergies
  rhythm?: BrainRhythmState
  elapsedMs: number
  audible: boolean
  profile: MotionProfile
  /** Pressione percettiva 0..1 dallo stato bio-percettivo; `null` se assente. */
  pressure: number | null
  /** Ampiezza delle deformazioni locali (softMode, regime). */
  amplitude: number
}

function clamp(value: number, minimum = 0, maximum = 1): number {
  return Math.max(minimum, Math.min(maximum, value))
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = clamp((value - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

/**
 * Hash a interi con valanga (variante splitmix): diffonde bene anche indici
 * piccoli e sequenziali (skills.md, "Hash a bassa diffusione").
 */
export function fluidBindHash(seed: number, index: number, salt: number): number {
  let x = (seed ^ Math.imul(index + 1, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca6b)) >>> 0
  x ^= x >>> 16
  x = Math.imul(x, 0x7feb352d)
  x ^= x >>> 15
  x = Math.imul(x, 0x846ca68b)
  x ^= x >>> 16
  return (x >>> 0) / 4_294_967_296
}

export function fluidBindSeedFromText(text: string): number {
  let hash = 2_166_136_261
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index)
    hash = Math.imul(hash, 16_777_619)
  }
  return hash >>> 0
}

function colorDistance(a: FluidBindRgb | Float32Array, b: FluidBindRgb | Float32Array, offsetA = 0, offsetB = 0): number {
  const dr = (a[offsetA] - b[offsetB]) / 255
  const dg = (a[offsetA + 1] - b[offsetB + 1]) / 255
  const db = (a[offsetA + 2] - b[offsetB + 2]) / 255
  return Math.sqrt((dr * dr + dg * dg + db * db) / 3)
}

// --- Analisi del raster (solo qui) -----------------------------------------

function computeCellColors(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  columns: number,
  rows: number,
): Float32Array {
  const colors = new Float32Array(columns * rows * 3)
  for (let row = 0; row < rows; row += 1) {
    const y0 = Math.floor((row * height) / rows)
    const y1 = Math.max(y0 + 1, Math.floor(((row + 1) * height) / rows))
    for (let column = 0; column < columns; column += 1) {
      const x0 = Math.floor((column * width) / columns)
      const x1 = Math.max(x0 + 1, Math.floor(((column + 1) * width) / columns))
      let r = 0
      let g = 0
      let b = 0
      let count = 0
      for (let y = y0; y < y1; y += 1) {
        for (let x = x0; x < x1; x += 1) {
          const pixel = (y * width + x) * 4
          r += data[pixel]
          g += data[pixel + 1]
          b += data[pixel + 2]
          count += 1
        }
      }
      const cell = (row * columns + column) * 3
      colors[cell] = r / count
      colors[cell + 1] = g / count
      colors[cell + 2] = b / count
    }
  }
  return colors
}

function clusterCells(colors: Float32Array, cellCount: number): Uint8Array {
  const order = Array.from({ length: cellCount }, (_, index) => index)
  const luminance = (cell: number) =>
    colors[cell * 3] * 0.2126 + colors[cell * 3 + 1] * 0.7152 + colors[cell * 3 + 2] * 0.0722
  order.sort((left, right) => luminance(left) - luminance(right))
  const centers = new Float32Array(CLUSTER_COUNT * 3)
  for (let k = 0; k < CLUSTER_COUNT; k += 1) {
    const cell = order[Math.min(cellCount - 1, Math.floor(((k + 0.5) / CLUSTER_COUNT) * cellCount))]
    centers.set(colors.subarray(cell * 3, cell * 3 + 3), k * 3)
  }
  const labels = new Uint8Array(cellCount)
  const sums = new Float64Array(CLUSTER_COUNT * 4)
  for (let iteration = 0; iteration < KMEANS_ITERATIONS; iteration += 1) {
    sums.fill(0)
    for (let cell = 0; cell < cellCount; cell += 1) {
      let best = 0
      let bestDistance = Number.POSITIVE_INFINITY
      for (let k = 0; k < CLUSTER_COUNT; k += 1) {
        const distance = colorDistance(colors, centers, cell * 3, k * 3)
        if (distance < bestDistance) {
          bestDistance = distance
          best = k
        }
      }
      labels[cell] = best
      sums[best * 4] += colors[cell * 3]
      sums[best * 4 + 1] += colors[cell * 3 + 1]
      sums[best * 4 + 2] += colors[cell * 3 + 2]
      sums[best * 4 + 3] += 1
    }
    for (let k = 0; k < CLUSTER_COUNT; k += 1) {
      const count = sums[k * 4 + 3]
      if (count === 0) continue
      centers[k * 3] = sums[k * 4] / count
      centers[k * 3 + 1] = sums[k * 4 + 1] / count
      centers[k * 3 + 2] = sums[k * 4 + 2] / count
    }
  }
  return labels
}

function labelComponents(labels: Uint8Array, columns: number, rows: number): { components: Int32Array; count: number } {
  const components = new Int32Array(columns * rows).fill(-1)
  const stack: number[] = []
  let count = 0
  for (let start = 0; start < components.length; start += 1) {
    if (components[start] !== -1) continue
    components[start] = count
    stack.push(start)
    while (stack.length > 0) {
      const cell = stack.pop() as number
      const column = cell % columns
      const row = (cell - column) / columns
      const neighbors = [
        column > 0 ? cell - 1 : -1,
        column < columns - 1 ? cell + 1 : -1,
        row > 0 ? cell - columns : -1,
        row < rows - 1 ? cell + columns : -1,
      ]
      for (const next of neighbors) {
        if (next < 0 || components[next] !== -1 || labels[next] !== labels[cell]) continue
        components[next] = count
        stack.push(next)
      }
    }
    count += 1
  }
  return { components, count }
}

/**
 * Poche regioni salienti del raster: zone di colore connesse, contrastate
 * rispetto ai vicini, né minuscole né di fondo. Ordinate per salienza.
 */
export function segmentFluidBindRegions(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  columns = GRID_COLUMNS,
  rows = GRID_ROWS,
): FluidBindSegmentation {
  const cellCount = columns * rows
  const colors = computeCellColors(data, width, height, columns, rows)
  const labels = clusterCells(colors, cellCount)
  const { components, count } = labelComponents(labels, columns, rows)
  const stats = Array.from({ length: count }, () => ({
    cells: 0,
    sumX: 0,
    sumY: 0,
    r: 0,
    g: 0,
    b: 0,
    minX: columns,
    maxX: -1,
    minY: rows,
    maxY: -1,
    sides: 0,
    sumXX: 0,
    sumYY: 0,
    sumXY: 0,
    border: [] as number[],
    contrastSum: 0,
    contrastEdges: 0,
  }))
  for (let cell = 0; cell < cellCount; cell += 1) {
    const id = components[cell]
    const stat = stats[id]
    const column = cell % columns
    const row = (cell - column) / columns
    stat.cells += 1
    stat.sumX += column + 0.5
    stat.sumY += row + 0.5
    stat.sumXX += (column + 0.5) ** 2
    stat.sumYY += (row + 0.5) ** 2
    stat.sumXY += (column + 0.5) * (row + 0.5)
    stat.r += colors[cell * 3]
    stat.g += colors[cell * 3 + 1]
    stat.b += colors[cell * 3 + 2]
    stat.minX = Math.min(stat.minX, column)
    stat.maxX = Math.max(stat.maxX, column)
    stat.minY = Math.min(stat.minY, row)
    stat.maxY = Math.max(stat.maxY, row)
    if (column === 0) stat.sides |= 1
    if (column === columns - 1) stat.sides |= 2
    if (row === 0) stat.sides |= 4
    if (row === rows - 1) stat.sides |= 8
    let onBorder = false
    const neighbors = [
      column > 0 ? cell - 1 : -1,
      column < columns - 1 ? cell + 1 : -1,
      row > 0 ? cell - columns : -1,
      row < rows - 1 ? cell + columns : -1,
    ]
    for (const next of neighbors) {
      if (next < 0 || components[next] === id) continue
      onBorder = true
      stat.contrastSum += colorDistance(colors, colors, cell * 3, next * 3)
      stat.contrastEdges += 1
    }
    if (onBorder) stat.border.push(cell)
  }
  const regions: FluidBindRegion[] = []
  stats.forEach((stat, component) => {
    const area = stat.cells / cellCount
    if (area < MIN_REGION_AREA || area > MAX_REGION_AREA) return
    let sides = 0
    for (let bit = stat.sides; bit > 0; bit >>= 1) sides += bit & 1
    if (sides > MAX_FRAME_SIDES) return
    const contrast = stat.contrastEdges > 0 ? stat.contrastSum / stat.contrastEdges : 0
    if (contrast < MIN_REGION_CONTRAST) return
    const elongation = regionElongation(stat)
    if (elongation > MAX_ELONGATION) return
    const boxArea = (stat.maxX - stat.minX + 1) * (stat.maxY - stat.minY + 1)
    const compactness = stat.cells / boxArea
    regions.push({
      component,
      cells: stat.cells,
      area,
      centroid: { x: stat.sumX / stat.cells, y: stat.sumY / stat.cells },
      color: [stat.r / stat.cells, stat.g / stat.cells, stat.b / stat.cells],
      contrast,
      salience: contrast * Math.sqrt(area) * (0.5 + 0.5 * compactness),
      elongation,
      border: stat.border,
    })
  })
  regions.sort((left, right) => right.salience - left.salience)
  return { columns, rows, components, cellColors: colors, regions: regions.slice(0, MAX_CANDIDATES) }
}

function regionElongation(stat: {
  cells: number
  sumX: number
  sumY: number
  sumXX: number
  sumYY: number
  sumXY: number
}): number {
  const meanX = stat.sumX / stat.cells
  const meanY = stat.sumY / stat.cells
  // Varianza di una cella piena (1/12) per non dividere per zero.
  const xx = stat.sumXX / stat.cells - meanX * meanX + 1 / 12
  const yy = stat.sumYY / stat.cells - meanY * meanY + 1 / 12
  const xy = stat.sumXY / stat.cells - meanX * meanY
  const spread = Math.sqrt(((xx - yy) / 2) ** 2 + xy * xy)
  const major = (xx + yy) / 2 + spread
  const minor = Math.max(1 / 12, (xx + yy) / 2 - spread)
  return Math.sqrt(major / minor)
}

/**
 * Il salto di colore più forte fra campioni vicini lungo il segmento fra due
 * celle, contato solo fuori dalle due regioni: misura se il vuoto
 * attraversato contiene un bordo (un altro oggetto).
 */
export function fluidBindPathEdge(
  segmentation: Pick<FluidBindSegmentation, 'columns' | 'components' | 'cellColors'>,
  fromCell: number,
  toCell: number,
  fromComponent: number,
  toComponent: number,
): number {
  const { columns, components, cellColors } = segmentation
  const ax = (fromCell % columns) + 0.5
  const ay = Math.floor(fromCell / columns) + 0.5
  const bx = (toCell % columns) + 0.5
  const by = Math.floor(toCell / columns) + 0.5
  const steps = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) * 2))
  let previous = -1
  let strongest = 0
  for (let step = 1; step < steps; step += 1) {
    const t = step / steps
    const cell = Math.floor(ay + (by - ay) * t) * columns + Math.floor(ax + (bx - ax) * t)
    const component = components[cell]
    if (component === fromComponent || component === toComponent) {
      previous = -1
      continue
    }
    if (previous >= 0 && previous !== cell) {
      strongest = Math.max(strongest, colorDistance(cellColors, cellColors, previous * 3, cell * 3))
    }
    previous = cell
  }
  return strongest
}

function segmentsCross(a: FluidBindPoint, b: FluidBindPoint, c: FluidBindPoint, d: FluidBindPoint): boolean {
  const orient = (p: FluidBindPoint, q: FluidBindPoint, r: FluidBindPoint) =>
    Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x))
  return orient(a, b, c) * orient(a, b, d) < 0 && orient(c, d, a) * orient(c, d, b) < 0
}

/**
 * Proposta minima e controllabile per la saturazione del campo (specifica
 * §27): distanza (un vuoto reale da attraversare, né contiguo né lontano),
 * salienza delle due regioni, affinità cromatica moderata; al massimo due
 * legami per regione, nessun incrocio, al massimo `maxBonds` legami.
 */
export function planFluidBindBonds(
  segmentation: FluidBindSegmentation,
  maxBonds: number,
  seed = 0,
): FluidBindBond[] {
  const { columns, regions } = segmentation
  const candidates: (FluidBindBond & { score: number })[] = []
  for (let i = 0; i < regions.length; i += 1) {
    for (let j = i + 1; j < regions.length; j += 1) {
      const a = regions[i]
      const b = regions[j]
      let best = Number.POSITIVE_INFINITY
      let bestA = a.border[0]
      let bestB = b.border[0]
      for (const cellA of a.border) {
        const ax = cellA % columns
        const ay = (cellA - ax) / columns
        for (const cellB of b.border) {
          const bx = cellB % columns
          const by = (cellB - bx) / columns
          const distance = (ax - bx) ** 2 + (ay - by) ** 2
          if (distance < best) {
            best = distance
            bestA = cellA
            bestB = cellB
          }
        }
      }
      const gap = Math.sqrt(best)
      if (gap < MIN_GAP_CELLS || gap > MAX_GAP_SHARE * columns) continue
      if (fluidBindPathEdge(segmentation, bestA, bestB, a.component, b.component) > VOID_EDGE_JUMP) continue
      const distanceFactor = 0.35 + 0.65 * Math.exp(-(((gap / columns - PREFERRED_GAP_SHARE) / 0.1) ** 2))
      const affinity = 0.6 + 0.4 * (1 - colorDistance(a.color, b.color))
      const ax = bestA % columns
      const bx = bestB % columns
      candidates.push({
        a: i,
        b: j,
        attachA: { x: ax + 0.5, y: (bestA - ax) / columns + 0.5 },
        attachB: { x: bx + 0.5, y: (bestB - bx) / columns + 0.5 },
        gap,
        sag: 0,
        score: (a.salience + b.salience) * distanceFactor * affinity,
      })
    }
  }
  candidates.sort((left, right) => right.score - left.score)
  const degree = new Map<number, number>()
  const chosen: FluidBindBond[] = []
  for (const candidate of candidates) {
    if (chosen.length >= maxBonds) break
    if ((degree.get(candidate.a) ?? 0) >= MAX_BOND_DEGREE) continue
    if ((degree.get(candidate.b) ?? 0) >= MAX_BOND_DEGREE) continue
    if (chosen.some((bond) => segmentsCross(bond.attachA, bond.attachB, candidate.attachA, candidate.attachB))) continue
    degree.set(candidate.a, (degree.get(candidate.a) ?? 0) + 1)
    degree.set(candidate.b, (degree.get(candidate.b) ?? 0) + 1)
    const h = fluidBindHash(seed, chosen.length, 31)
    const sign = fluidBindHash(seed, chosen.length, 37) < 0.5 ? -1 : 1
    chosen.push({
      a: candidate.a,
      b: candidate.b,
      attachA: candidate.attachA,
      attachB: candidate.attachB,
      gap: candidate.gap,
      sag: sign * (0.35 + 0.65 * h),
    })
  }
  return chosen
}

function nearestBorderCell(region: FluidBindRegion, columns: number, x: number, y: number): number {
  let best = region.border[0]
  let bestDistance = Number.POSITIVE_INFINITY
  for (const cell of region.border) {
    const cx = (cell % columns) + 0.5
    const cy = Math.floor(cell / columns) + 0.5
    const distance = (cx - x) ** 2 + (cy - y) ** 2
    if (distance < bestDistance) {
      bestDistance = distance
      best = cell
    }
  }
  return best
}

/**
 * Il fascio di un legame: il primo filamento è il legame stesso; gli altri
 * partono da celle di bordo scostate di lato, alternando i due versi. Un
 * filamento vale solo se rispetta lo stesso vincolo del legame (nessun bordo
 * netto sul tragitto, specifica §45), non si sovrappone a un altro e non lo
 * incrocia. Tempi propri deterministici per filamento: tutti partono dallo
 * stesso evento, ognuno con il suo ritardo e la sua durata.
 */
export function planFluidBindStrands(
  segmentation: FluidBindSegmentation,
  bond: FluidBindBond,
  count: number,
  seed = 0,
  bondIndex = 0,
): FluidBindStrand[] {
  const { columns, regions } = segmentation
  const a = regions[bond.a]
  const b = regions[bond.b]
  const dx = bond.attachB.x - bond.attachA.x
  const dy = bond.attachB.y - bond.attachA.y
  const length = Math.hypot(dx, dy) || 1
  const nx = -dy / length
  const ny = dx / length
  const strands: FluidBindStrand[] = []
  const cellPoint = (cell: number): FluidBindPoint => ({ x: (cell % columns) + 0.5, y: Math.floor(cell / columns) + 0.5 })
  for (let k = 0; strands.length < count && k < count * 3; k += 1) {
    const index = strands.length
    let attachA = bond.attachA
    let attachB = bond.attachB
    if (k > 0) {
      const offset = Math.ceil(k / 2) * (k % 2 === 1 ? 1 : -1) * STRAND_SPACING_CELLS
      const cellA = nearestBorderCell(a, columns, bond.attachA.x + nx * offset, bond.attachA.y + ny * offset)
      const cellB = nearestBorderCell(b, columns, bond.attachB.x + nx * offset, bond.attachB.y + ny * offset)
      attachA = cellPoint(cellA)
      attachB = cellPoint(cellB)
      const gap = Math.hypot(attachB.x - attachA.x, attachB.y - attachA.y)
      if (gap < MIN_GAP_CELLS * 0.75 || gap > MAX_GAP_SHARE * columns) continue
      const tooClose = strands.some(
        (other) =>
          Math.hypot(other.attachA.x - attachA.x, other.attachA.y - attachA.y) < STRAND_MIN_SEPARATION_CELLS &&
          Math.hypot(other.attachB.x - attachB.x, other.attachB.y - attachB.y) < STRAND_MIN_SEPARATION_CELLS,
      )
      if (tooClose) continue
      if (strands.some((other) => segmentsCross(other.attachA, other.attachB, attachA, attachB))) continue
      if (fluidBindPathEdge(segmentation, cellA, cellB, a.component, b.component) > VOID_EDGE_JUMP) continue
    }
    const salt = bondIndex * 16 + index
    strands.push({
      attachA,
      attachB,
      weight: STRAND_WEIGHTS[Math.min(index, STRAND_WEIGHTS.length - 1)],
      delayBeats: index === 0 ? 0 : (0.15 + 0.85 * fluidBindHash(seed, salt, 61)) * STRAND_MAX_DELAY_BEATS,
      durationFactor: index === 0 ? 1 : 0.75 + 0.55 * fluidBindHash(seed, salt, 67),
      sag: bond.sag * (index === 0 ? 1 : 0.7 + 0.6 * fluidBindHash(seed, salt, 71)),
    })
  }
  return strands
}

// --- Stato animato (memoria fuori istanza) ---------------------------------

/** `strands`: filamenti per legame, uno stesso numero o uno per legame. */
export function createFluidBindState(seed: number, bondCount: number, strands: number | number[] = 1): FluidBindState {
  return {
    seed,
    bonds: Array.from({ length: bondCount }, (_, index) => ({
      born: false,
      growth: 0,
      strands: Array.from({ length: Array.isArray(strands) ? strands[index] ?? 1 : strands }, () => ({
        pulses: [],
        swell: [0, 0] as [number, number],
        contraction: [0, 0] as [number, number],
        stiff: 0,
      })),
    })),
    lastBeatIndex: null,
    transientArmed: { lowMid: true, mid: true, high: true },
    low: 0,
    lowMid: 0,
    tension: 0.5,
    tremor: 0,
    tremorSeed: 0,
    spark: 0,
    sparkSeed: 0,
    eventCount: 0,
    pulseCount: 0,
    births: 0,
  }
}

export function isFluidBindAudible(bands: BandEnergies, rhythm?: BrainRhythmState): boolean {
  return rhythm?.active !== false && bands.low + bands.lowMid + bands.mid + bands.high > SILENCE_ENERGY
}

export function fluidBindPulseDurationMs(profile: MotionProfile, beatDurationMs: number): number {
  return clamp(PROFILE_PULSE_BEATS[profile] * beatDurationMs, 220, 1_800)
}

/** Quanti legami possono esistere con la tensione corrente (specifica §18, §21). */
export function fluidBindMaxBorn(bondCount: number, tension: number): number {
  if (bondCount === 0) return 0
  return tension > DENSE_TENSION ? bondCount : Math.max(1, bondCount - 1)
}

function decay(value: number, elapsedMs: number, tauMs: number): number {
  return value * Math.exp(-elapsedMs / Math.max(1, tauMs))
}

function follow(value: number, target: number, elapsedMs: number, riseMs: number, fallMs: number): number {
  const tau = target > value ? riseMs : fallMs
  return value + (target - value) * (1 - Math.exp(-elapsedMs / tau))
}

/** Partenza: il bordo d'origine si contrae, il filamento si tende. */
function departPulse(strand: FluidBindStrandState, pulse: FluidBindPulse): void {
  pulse.departed = true
  strand.contraction[pulse.from] = Math.max(strand.contraction[pulse.from], pulse.strength)
  strand.stiff = Math.max(strand.stiff, pulse.strength)
}

/** Tempi propri dei filamenti; senza indicazioni tutti partono insieme. */
export type FluidBindStrandTiming = { delayBeats: number; durationFactor: number; weight: number }

/**
 * Un evento musicale fa partire un impulso su TUTTI i filamenti di tutti i
 * legami chiusi, nello stesso istante; ogni filamento parte dopo il proprio
 * ritardo e viaggia con la propria durata. Il verso è per legame.
 */
function launchPulses(
  state: FluidBindState,
  strength: number,
  input: FluidBindInput,
  timings: FluidBindStrandTiming[][] | undefined,
  salt: number,
): boolean {
  const beatMs = input.rhythm?.beatDurationMs ?? 500
  const baseDuration = fluidBindPulseDurationMs(input.profile, beatMs)
  let launched = false
  state.bonds.forEach((bond, bondIndex) => {
    if (!bond.born || bond.growth < 1) return
    const from: 0 | 1 = fluidBindHash(state.seed + bondIndex, state.eventCount, 7 + salt) < 0.5 ? 0 : 1
    bond.strands.forEach((strand, strandIndex) => {
      const timing = timings?.[bondIndex]?.[strandIndex]
      const pulse: FluidBindPulse = {
        from,
        strength: clamp(strength * (timing?.weight ?? 1)),
        elapsedMs: 0,
        delayMs: (timing?.delayBeats ?? 0) * beatMs,
        durationMs: baseDuration * (timing?.durationFactor ?? 1),
        departed: false,
        arrived: false,
      }
      strand.pulses.push(pulse)
      if (pulse.delayMs <= 0) departPulse(strand, pulse)
      if (strand.pulses.length > MAX_PULSES_PER_STRAND) strand.pulses.shift()
    })
    launched = true
  })
  if (launched) state.pulseCount += 1
  return launched
}

function birthNext(state: FluidBindState): boolean {
  const maxBorn = fluidBindMaxBorn(state.bonds.length, state.tension)
  const born = state.bonds.filter((bond) => bond.born)
  if (born.length >= maxBorn) return false
  const last = born[born.length - 1]
  if (last && last.growth < NEXT_BIRTH_GROWTH) return false
  const next = state.bonds.find((bond) => !bond.born)
  if (!next) return false
  next.born = true
  state.births += 1
  return true
}

/**
 * Avanza lo stato. Gli eventi musicali sono letti a ogni chiamata, prima di
 * qualunque frame pacing (Check Beatmatch). Senza audio: nessuna nascita,
 * nessuna crescita, tensione e inviluppi lenti fermi; gli inviluppi brevi
 * decadono e gli impulsi già partiti finiscono il loro tragitto.
 */
export function advanceFluidBindState(
  state: FluidBindState,
  input: FluidBindInput,
  timings?: FluidBindStrandTiming[][],
): void {
  const { elapsedMs, rhythm, bands, profile, audible } = input
  const beatMs = rhythm?.beatDurationMs ?? 500

  // Inviluppi brevi: decadono sempre (quiete progressiva).
  state.tremor = decay(state.tremor, elapsedMs, PROFILE_TREMOR_MS[profile])
  state.spark = decay(state.spark, elapsedMs, SPARK_DECAY_MS)
  for (const strand of state.bonds.flatMap((bond) => bond.strands)) {
    strand.stiff = decay(strand.stiff, elapsedMs, STIFF_DECAY_MS)
    for (const end of [0, 1] as const) {
      strand.swell[end] = decay(strand.swell[end], elapsedMs, beatMs * 0.6)
      strand.contraction[end] = decay(strand.contraction[end], elapsedMs, beatMs * 0.4)
    }
    for (const pulse of strand.pulses) {
      pulse.elapsedMs += elapsedMs
      if (!pulse.departed && pulse.elapsedMs >= pulse.delayMs) departPulse(strand, pulse)
      if (!pulse.arrived && fluidBindPulseProgress(pulse) >= PULSE_ARRIVAL) {
        pulse.arrived = true
        const to = pulse.from === 0 ? 1 : 0
        strand.swell[to] = Math.max(strand.swell[to], pulse.strength)
      }
    }
    strand.pulses = strand.pulses.filter((pulse) => pulse.elapsedMs < pulse.delayMs + pulse.durationMs)
  }

  // Eventi: i fronti dei transienti vanno sempre seguiti per riarmarsi.
  let beatAccent = 0
  const transients: Partial<Record<'lowMid' | 'mid' | 'high', number>> = {}
  if (rhythm) {
    if (state.lastBeatIndex === null) {
      state.lastBeatIndex = rhythm.beatIndex
    } else if (rhythm.beatIndex !== state.lastBeatIndex) {
      state.lastBeatIndex = rhythm.beatIndex
      beatAccent = calculateRhythmicAccent(rhythm)
    }
    for (const band of ['lowMid', 'mid', 'high'] as const) {
      const value = rhythm.bandTransients[band]
      if (state.transientArmed[band] && value >= TRANSIENT_FIRE) {
        state.transientArmed[band] = false
        transients[band] = value
      } else if (!state.transientArmed[band] && value <= TRANSIENT_REARM) {
        state.transientArmed[band] = true
      }
    }
  }
  if (!audible) return

  // Scala lenta.
  state.low = follow(state.low, bands.low, elapsedMs, 120, 600)
  state.lowMid = follow(state.lowMid, bands.lowMid, elapsedMs, 200, 900)
  if (input.pressure !== null) {
    state.tension = follow(state.tension, clamp(input.pressure), elapsedMs, TENSION_TAU_MS, TENSION_TAU_MS)
  }

  // Crescita dei ponti nati: lowMid costruisce la relazione, low la nutre.
  const growthPerMs =
    (PROFILE_GROWTH[profile] * (0.25 + 0.8 * clamp(state.lowMid * 2) + 0.25 * clamp(state.low * 2))) /
    (GROWTH_BEATS * beatMs)
  for (const bond of state.bonds) {
    if (bond.born && bond.growth < 1) bond.growth = clamp(bond.growth + growthPerMs * elapsedMs)
  }

  if (beatAccent >= BEAT_MIN_ACCENT) {
    state.eventCount += 1
    if (!state.bonds.some((bond) => bond.born)) birthNext(state)
    const strength = beatAccent * (0.55 + 0.45 * clamp(state.low * 2)) * input.amplitude
    launchPulses(state, strength, input, timings, 0)
    // I ponti ancora aperti: il colpo spinge la materia che cresce.
    for (const bond of state.bonds) {
      if (!bond.born || bond.growth >= 1) continue
      bond.growth = clamp(bond.growth + BEAT_GROWTH_PUSH * beatAccent)
      for (const strand of bond.strands) strand.stiff = Math.max(strand.stiff, beatAccent * input.amplitude)
    }
  }
  if (transients.lowMid !== undefined) {
    state.eventCount += 1
    // Nascita di un nuovo legame; se non può nascere, propagazione più
    // debole del colpo su tutti i ponti chiusi.
    if (!birthNext(state)) launchPulses(state, transients.lowMid * 0.6 * input.amplitude, input, timings, 1)
  }
  if (transients.mid !== undefined) {
    state.eventCount += 1
    state.tremor = Math.max(state.tremor, transients.mid)
    state.tremorSeed = state.eventCount
  }
  if (transients.high !== undefined) {
    state.eventCount += 1
    state.spark = Math.max(state.spark, transients.high)
    state.sparkSeed = state.eventCount
  }
}

// --- Forma del ponte (pure) ------------------------------------------------

/** Collo del ponte in pixel: il low lo ispessisce, la tensione lo stringe. */
export function fluidBindNeckWidth(low: number, tension: number, scale: number): number {
  return scale * (NECK_BASE_PX + NECK_LOW_PX * clamp(low * 2)) * (1 - 0.45 * clamp(tension)) + 0.6 * scale
}

/** Mezza larghezza lungo il ponte: piena agli attacchi, stretta al collo. */
export function fluidBindHalfWidth(s: number, endWidth: number, neckWidth: number): number {
  return neckWidth + (endWidth - neckWidth) * Math.abs(2 * s - 1) ** 2.4
}

/** Quanto è avanzata la materia da ciascun estremo, come frazione del ponte. */
export function fluidBindReach(growth: number): number {
  return smoothstep(0.15, 1, growth) / 2
}

/** Avanzamento 0..1 dell'impulso, contato dalla fine del suo ritardo. */
export function fluidBindPulseProgress(pulse: FluidBindPulse): number {
  return clamp((pulse.elapsedMs - pulse.delayMs) / pulse.durationMs)
}

export function fluidBindPulsePosition(pulse: FluidBindPulse): number {
  const t = fluidBindPulseProgress(pulse)
  const eased = t * t * (3 - 2 * t)
  return pulse.from === 0 ? eased : 1 - eased
}

export function fluidBindPulseBump(s: number, pulse: FluidBindPulse): number {
  if (!pulse.departed && pulse.elapsedMs < pulse.delayMs) return 0
  const fade = 1 - smoothstep(0.85, 1, fluidBindPulseProgress(pulse))
  return pulse.strength * fade * Math.exp(-(((s - fluidBindPulsePosition(pulse)) / PULSE_SIGMA) ** 2))
}

/** La materia di un filamento in ritardo arriva dopo quella del principale. */
export function fluidBindStrandGrowth(growth: number, delayBeats: number): number {
  const lag = 0.6 * clamp(delayBeats / STRAND_MAX_DELAY_BEATS)
  return lag <= 0 ? growth : clamp((growth - 0.35 * lag) / (1 - 0.35 * lag))
}

// --- Preparazione e controller ---------------------------------------------

type PreparedEnd = {
  /** Punto di attacco in pixel della tela interna. */
  x: number
  y: number
  /** Direzione verso l'altra regione. */
  dirX: number
  dirY: number
  radius: number
  /** Goccia sfumata nel colore locale della regione: nessun pixel copiato. */
  sprite: HTMLCanvasElement
  color: FluidBindRgb
}

type PreparedStrand = {
  strand: FluidBindStrand
  ends: [PreparedEnd, PreparedEnd]
}

type PreparedBond = {
  bond: FluidBindBond
  strands: PreparedStrand[]
}

type PreparedFluidBind = {
  width: number
  height: number
  base: HTMLCanvasElement
  regions: FluidBindRegion[]
  bonds: PreparedBond[]
  timings: FluidBindStrandTiming[][]
}

function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

function drawBitmapCover(context: CanvasRenderingContext2D, bitmap: ImageBitmap, width: number, height: number): void {
  const scale = Math.max(width / bitmap.width, height / bitmap.height)
  const sourceWidth = width / scale
  const sourceHeight = height / scale
  context.drawImage(
    bitmap,
    (bitmap.width - sourceWidth) / 2,
    (bitmap.height - sourceHeight) / 2,
    sourceWidth,
    sourceHeight,
    0,
    0,
    width,
    height,
  )
}

/**
 * Colore medio dei pixel della regione attorno all'attacco: la materia ha il
 * colore del bordo da cui nasce, ma non ne ripete il disegno (collaudo del
 * Capo Supremo, 2026-11-21).
 */
function localRegionColor(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  segmentation: FluidBindSegmentation,
  region: FluidBindRegion,
  centerX: number,
  centerY: number,
  radius: number,
): FluidBindRgb {
  const cellWidth = width / segmentation.columns
  const cellHeight = height / segmentation.rows
  let r = 0
  let g = 0
  let b = 0
  let count = 0
  const step = Math.max(1, Math.floor(radius / 6))
  for (let y = Math.max(0, Math.round(centerY - radius)); y < Math.min(height, centerY + radius); y += step) {
    for (let x = Math.max(0, Math.round(centerX - radius)); x < Math.min(width, centerX + radius); x += step) {
      if (Math.hypot(x - centerX, y - centerY) > radius) continue
      const cell =
        Math.min(segmentation.rows - 1, Math.floor(y / cellHeight)) * segmentation.columns +
        Math.min(segmentation.columns - 1, Math.floor(x / cellWidth))
      if (segmentation.components[cell] !== region.component) continue
      const pixel = (y * width + x) * 4
      r += data[pixel]
      g += data[pixel + 1]
      b += data[pixel + 2]
      count += 1
    }
  }
  return count > 0 ? [r / count, g / count, b / count] : region.color
}

/** Goccia sfumata nel colore della regione. */
function buildSprite(color: FluidBindRgb): HTMLCanvasElement | null {
  const sprite = createCanvas(SPRITE_SIZE, SPRITE_SIZE)
  const context = sprite.getContext('2d')
  if (!context) return null
  const half = SPRITE_SIZE / 2
  // A tinta piena: un nucleo schiarito lasciava una riga chiara lungo ogni
  // filamento e un "occhio" agli attacchi (prima resa del fascio).
  const gradient = context.createRadialGradient(half, half, 0, half, half, half)
  gradient.addColorStop(0, rgba(color, 1))
  gradient.addColorStop(0.5, rgba(color, 0.9))
  gradient.addColorStop(0.8, rgba(color, 0.4))
  gradient.addColorStop(1, rgba(color, 0))
  context.fillStyle = gradient
  context.fillRect(0, 0, SPRITE_SIZE, SPRITE_SIZE)
  return sprite
}

const fluidBindSourceCache = new WeakMap<Blob, Map<string, Promise<PreparedFluidBind>>>()
const fluidBindStateMemory = new WeakMap<Blob, FluidBindState>()

async function prepareFluidBindSource(
  raster: Blob,
  width: number,
  height: number,
  maxBonds: number,
  strandCount: number,
  seed: number,
): Promise<PreparedFluidBind> {
  const key = `${width}x${height}:${maxBonds}:${strandCount}`
  const byResolution = fluidBindSourceCache.get(raster) ?? new Map<string, Promise<PreparedFluidBind>>()
  fluidBindSourceCache.set(raster, byResolution)
  const cached = byResolution.get(key)
  if (cached) return cached
  const preparation = (async () => {
    const startedAt = performance.now()
    const bitmap = await createImageBitmap(raster)
    try {
      const base = createCanvas(width, height)
      const context = base.getContext('2d', { willReadFrequently: true })
      if (!context) throw new Error('Canvas 2D non disponibile')
      drawBitmapCover(context, bitmap, width, height)
      const data = context.getImageData(0, 0, width, height).data
      const segmentation = segmentFluidBindRegions(data, width, height)
      const plan = planFluidBindBonds(segmentation, maxBonds, seed)
      const cellWidth = width / segmentation.columns
      const cellHeight = height / segmentation.rows
      const bonds: PreparedBond[] = []
      const sprites = new Map<string, HTMLCanvasElement>()
      const spriteFor = (color: FluidBindRgb): HTMLCanvasElement | null => {
        const key = color.map((value) => Math.round(value / 4)).join(',')
        const cached = sprites.get(key)
        if (cached) return cached
        const sprite = buildSprite(color)
        if (sprite) sprites.set(key, sprite)
        return sprite
      }
      plan.forEach((bond, bondIndex) => {
        const strands: PreparedStrand[] = []
        for (const strand of planFluidBindStrands(segmentation, bond, strandCount, seed, bondIndex)) {
          const ends: PreparedEnd[] = []
          for (const [regionIndex, attach, other] of [
            [bond.a, strand.attachA, strand.attachB],
            [bond.b, strand.attachB, strand.attachA],
          ] as const) {
            const region = segmentation.regions[regionIndex]
            const x = attach.x * cellWidth
            const y = attach.y * cellHeight
            const dx = (other.x - attach.x) * cellWidth
            const dy = (other.y - attach.y) * cellHeight
            const length = Math.hypot(dx, dy) || 1
            const radius = cellWidth * clamp(Math.sqrt(region.cells) * 0.32, 2, 4.5) * (0.55 + 0.45 * strand.weight)
            const color = localRegionColor(data, width, height, segmentation, region, x, y, radius * 1.5)
            const sprite = spriteFor(color)
            if (!sprite) break
            ends.push({ x, y, dirX: dx / length, dirY: dy / length, radius, sprite, color })
          }
          if (ends.length === 2) strands.push({ strand, ends: [ends[0], ends[1]] })
        }
        if (strands.length > 0) bonds.push({ bond, strands })
      })
      const timings = bonds.map(({ strands }) => strands.map(({ strand }) => ({
        delayBeats: strand.delayBeats,
        durationFactor: strand.durationFactor,
        weight: strand.weight,
      })))
      brainPerformanceMetrics.recordArtworkPreparation(performance.now() - startedAt)
      return { width, height, base, regions: segmentation.regions, bonds, timings }
    } finally {
      bitmap.close()
    }
  })()
  byResolution.set(key, preparation)
  preparation.catch(() => byResolution.delete(key))
  return preparation
}

function rgba([r, g, b]: FluidBindRgb, alpha: number, lift = 0): string {
  const mix = (value: number) => Math.round(value + (255 - value) * lift)
  return `rgba(${mix(r)}, ${mix(g)}, ${mix(b)}, ${clamp(alpha).toFixed(3)})`
}

export function createBrainFluidBindScene(pluginContext: BrainRendererPluginContext): BrainSceneRendererController {
  const outputCanvas = createCanvas(NORMAL_WIDTH, NORMAL_HEIGHT)
  outputCanvas.dataset.brainRenderer = 'fluid-bind'
  outputCanvas.dataset.fluidBind = 'preparing'
  outputCanvas.setAttribute('aria-hidden', 'true')
  Object.assign(outputCanvas.style, {
    position: 'absolute',
    inset: '0',
    display: 'block',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    transform: 'translateZ(0)',
  })
  pluginContext.container.appendChild(outputCanvas)
  let context = outputCanvas.getContext('2d', { alpha: false })

  let destroyed = false
  let failed = false
  let resourcePressure = false
  let opacity = 1
  let bioPerception: BrainBioPerceptionState | null = null
  let preparationStarted = false
  let prepared: PreparedFluidBind | null = null
  let state: FluidBindState | null = null
  let lastUpdateAt = Number.NaN
  let lastDrawAt = Number.NEGATIVE_INFINITY
  let lastSignature = ''
  const counters = { updates: 0, audible: 0, draws: 0 }
  const seed = fluidBindSeedFromText(pluginContext.scene.frameId ?? 'fluid-bind')

  const prepare = (lowPowerMode: boolean): void => {
    if (preparationStarted || destroyed) return
    preparationStarted = true
    const lightweight = lowPowerMode || resourcePressure
    const width = lightweight ? LOW_POWER_WIDTH : NORMAL_WIDTH
    const height = lightweight ? LOW_POWER_HEIGHT : NORMAL_HEIGHT
    const maxBonds = lowPowerMode ? FLUID_BIND_LOW_POWER_MAX_BONDS : FLUID_BIND_MAX_BONDS
    const strandCount = lightweight ? FLUID_BIND_LOW_POWER_STRANDS : FLUID_BIND_STRANDS
    outputCanvas.width = width
    outputCanvas.height = height
    context = outputCanvas.getContext('2d', { alpha: false })
    void prepareFluidBindSource(pluginContext.raster, width, height, maxBonds, strandCount, seed)
      .then((result) => {
        if (destroyed) return
        if (result.bonds.length === 0) {
          // Nessuna coppia di regioni separate da un vuoto: senza relazione
          // non c'è grammatica; la rete di sicurezza dell'host sostituisce.
          failed = true
          outputCanvas.dataset.fluidBind = 'failed'
          brainWarn('render', 'Fluid Bind senza legami possibili', {
            frameId: pluginContext.scene.frameId,
            regioni: result.regions.length,
          })
          return
        }
        prepared = result
        const remembered = fluidBindStateMemory.get(pluginContext.raster)
        const strandCounts = result.bonds.map((bond) => bond.strands.length)
        const matches =
          remembered !== undefined &&
          remembered.bonds.length === result.bonds.length &&
          remembered.bonds.every((bond, index) => bond.strands.length === strandCounts[index])
        state = matches ? remembered : createFluidBindState(seed, result.bonds.length, strandCounts)
        fluidBindStateMemory.set(pluginContext.raster, state)
        // Check Materia (specifica §35): masse rilevate, bordi d'origine e
        // regioni collegate restano verificabili, non esposti al pubblico.
        outputCanvas.dataset.fluidBind = 'ready'
        outputCanvas.dataset.fluidBindRegions = result.regions
          .map((region) => `${region.component}:${(region.area * 100).toFixed(1)}%@${region.centroid.x.toFixed(1)},${region.centroid.y.toFixed(1)}`)
          .join(';')
        outputCanvas.dataset.fluidBindBonds = result.bonds
          .map(({ bond, strands }) => `${result.regions[bond.a].component}-${result.regions[bond.b].component}@${bond.attachA.x},${bond.attachA.y}>${bond.attachB.x},${bond.attachB.y}x${strands.length}`)
          .join(';')
        brainLog('render', 'Fluid Bind preparato', {
          frameId: pluginContext.scene.frameId,
          regioni: result.regions.length,
          legami: outputCanvas.dataset.fluidBindBonds,
          risoluzione: `${width}x${height}`,
          memoria: matches ? 'ripresa' : 'nuova',
        })
      })
      .catch((error) => {
        if (destroyed) return
        failed = true
        outputCanvas.dataset.fluidBind = 'failed'
        brainWarn('render', 'Fluid Bind non preparato', { frameId: pluginContext.scene.frameId, error })
      })
  }

  const drawStrand = (
    target: CanvasRenderingContext2D,
    item: PreparedStrand,
    strandState: FluidBindStrandState,
    growth: number,
    current: FluidBindState,
    salt: number,
    scale: number,
    amplitude: number,
    lightweight: boolean,
    hub: FluidBindPoint | null,
  ): void => {
    const [endA, endB] = item.ends
    const { weight } = item.strand
    const thin = smoothstep(0.15, 0.85, opacity)
    const lowNorm = clamp(current.low * 2)
    const strandGrowth = fluidBindStrandGrowth(growth, item.strand.delayBeats)
    // 1. Le regioni reagiscono a ogni attacco: il bordo si protende verso
    // l'altra, si gonfia all'arrivo di un impulso e si contrae alla partenza.
    const awaken = smoothstep(0, 0.15, strandGrowth)
    if (awaken > 0.001) {
      item.ends.forEach((end, which) => {
        const bulge = clamp(
          (0.45 * awaken + 0.3 * lowNorm * awaken + 0.6 * strandState.swell[which] - 0.35 * strandState.contraction[which]) * thin,
          -0.2,
          1,
        )
        const size = end.radius * 1.6 * (1 + 0.35 * bulge)
        const cx = end.x + end.dirX * end.radius * 0.55 * Math.max(0, bulge)
        const cy = end.y + end.dirY * end.radius * 0.55 * Math.max(0, bulge)
        target.globalAlpha = awaken * 0.6
        target.drawImage(end.sprite, cx - size / 2, cy - size / 2, size, size)
      })
    }
    const reach = fluidBindReach(strandGrowth)
    if (reach <= 0) return

    // 2. Spina: curva propria del filamento, che la tensione e il colpo tendono.
    const ax = endA.x
    const ay = endA.y
    const bx = endB.x
    const by = endB.y
    const length = Math.hypot(bx - ax, by - ay) || 1
    const own = strandControl(item, strandState, current.tension)
    const cx = hub ? own.x + (hub.x - own.x) * HUB_PULL : own.x
    const cy = hub ? own.y + (hub.y - own.y) * HUB_PULL : own.y
    const knots = [0, 1, 2, 3, 4].map((k) => fluidBindHash(current.seed + salt, current.tremorSeed, k) * 2 - 1)
    const tremorPx =
      TREMOR_PX * scale * current.tremor * amplitude * brainBioLocalMotionScale(bioPerception?.regime)
    const spine = (s: number): [number, number, number, number] => {
      const u = 1 - s
      let x = u * u * ax + 2 * u * s * cx + s * s * bx
      let y = u * u * ay + 2 * u * s * cy + s * s * by
      const tx = 2 * u * (cx - ax) + 2 * s * (bx - cx)
      const ty = 2 * u * (cy - ay) + 2 * s * (by - cy)
      const tl = Math.hypot(tx, ty) || 1
      const pnx = -ty / tl
      const pny = tx / tl
      if (tremorPx > 0.05) {
        const position = s * 4
        const k = Math.min(3, Math.floor(position))
        const f = position - k
        const wobble = (knots[k] * (1 - f) + knots[k + 1] * f) * Math.sin(Math.PI * s)
        x += pnx * wobble * tremorPx
        y += pny * wobble * tremorPx
      }
      return [x, y, pnx, pny]
    }
    // I secondari più sottili: sovrapposti con lo stesso spessore il fascio
    // si chiudeva in un braccio pieno (prima resa del fascio, 2026-11-21).
    const endWidth = Math.min(endA.radius, endB.radius) * (END_WIDTH_SHARE + 0.3 * lowNorm) * weight
    const neck = fluidBindNeckWidth(current.low, current.tension, scale) * (0.45 + 0.55 * weight)
    const open = reach < 0.499
    // Mezza larghezza in `s`, più l'estremo d'origine e la forza dell'impulso
    // che vi passa (la materia trasportata ha il colore di chi l'ha spinta).
    const halfWidth = (s: number): { w: number; origin: 0 | 1; carried: number } => {
      let carried = 0
      let origin: 0 | 1 = 0
      for (const pulse of strandState.pulses) {
        const bump = fluidBindPulseBump(s, pulse)
        if (bump > carried) {
          carried = bump
          origin = pulse.from
        }
      }
      // Finché il ponte è aperto, la punta che avanza resta una goccia.
      const tip = open && Math.min(s, 1 - s) > reach - 0.02 ? Math.max(neck, endWidth * 0.45) : 0
      const w = Math.max(tip, fluidBindHalfWidth(s, endWidth, neck) + carried * endWidth * PULSE_SWELL) * thin
      return { w: Math.max(0.4, w), origin, carried: clamp(carried) }
    }
    const sides: [number, number][] = open ? [[0, reach], [1 - reach, 1]] : [[0, 1]]

    // 3. Corpo: gocce nel colore delle due regioni lungo la spina, con il
    // colore che migra da A a B. Nessuna ombra disegnata: con un poligono i
    // capi avevano spigoli netti, a cono (prima resa reale, 2026-11-21).
    const stepRatio = lightweight ? LIGHT_STAMP_STEP_RATIO : STAMP_STEP_RATIO
    for (const [from, to] of sides) {
      let s = from
      while (s <= to + 1e-6) {
        const [x, y] = spine(s)
        const { w, origin, carried } = halfWidth(s)
        const mix = smoothstep(0.3, 0.7, s) * (1 - carried * PULSE_CARRY) + origin * carried * PULSE_CARRY
        const size = w * 2.2
        if (1 - mix > 0.03) {
          target.globalAlpha = 1 - mix
          target.drawImage(endA.sprite, x - size / 2, y - size / 2, size, size)
        }
        if (mix > 0.03) {
          target.globalAlpha = mix
          target.drawImage(endB.sprite, x - size / 2, y - size / 2, size, size)
        }
        if (carried > 0.05) {
          // Luminosità transitoria dell'impulso, con la stessa materia.
          target.globalCompositeOperation = 'screen'
          target.globalAlpha = carried * PULSE_GLOW
          target.drawImage(mix < 0.5 ? endA.sprite : endB.sprite, x - size / 2, y - size / 2, size, size)
          target.globalCompositeOperation = 'source-over'
        }
        s += Math.max(1.4 * scale, w * stepRatio) / length
      }
    }

    // 4. Scariche, solo sugli high, nei colori delle due regioni schiariti:
    // nessun colore estraneo al raster. Senza high non c'è: un riflesso fisso
    // si leggeva come una linea disegnata (prima resa reale, 2026-11-21).
    if (current.spark > 0.04) {
      const sparks = Math.max(1, Math.round((lightweight ? LIGHT_SPARKS : NORMAL_SPARKS) * weight * 0.5))
      for (let k = 0; k < sparks; k += 1) {
        const position = fluidBindHash(current.seed + salt, current.sparkSeed, k + 11)
        const s = position < 0.5 ? position * 2 * reach : 1 - (position - 0.5) * 2 * reach
        const [x, y, pnx, pny] = spine(s)
        const { w } = halfWidth(s)
        const across = (fluidBindHash(current.seed + salt, current.sparkSeed, k + 41) - 0.5) * w
        target.globalAlpha = current.spark * 0.8 * thin
        target.fillStyle = rgba(s < 0.5 ? endA.color : endB.color, 1, 0.7)
        target.beginPath()
        target.arc(x + pnx * across, y + pny * across, (0.6 + 0.6 * fluidBindHash(current.seed, k, 53)) * scale, 0, Math.PI * 2)
        target.fill()
      }
    }
    target.globalAlpha = 1
  }

  /** Punto di controllo della spina: curva propria, tesa da tensione e colpo. */
  const strandControl = (item: PreparedStrand, strandState: FluidBindStrandState, tension: number): FluidBindPoint => {
    const [endA, endB] = item.ends
    const length = Math.hypot(endB.x - endA.x, endB.y - endA.y) || 1
    const nx = -(endB.y - endA.y) / length
    const ny = (endB.x - endA.x) / length
    const bend = item.strand.sag * SAG_SHARE * length * (1 - 0.7 * tension) * (1 - 0.35 * strandState.stiff)
    return { x: (endA.x + endB.x) / 2 + nx * bend, y: (endA.y + endB.y) / 2 + ny * bend }
  }

  const draw = (amplitude: number, lightweight: boolean): void => {
    if (!prepared || !state || !context) return
    const scale = prepared.width / NORMAL_WIDTH
    context.setTransform(1, 0, 0, 1, 0, 0)
    context.globalAlpha = 1
    context.globalCompositeOperation = 'source-over'
    context.drawImage(prepared.base, 0, 0)
    const current = state
    // Collo di ogni fascio: il punto di controllo del filamento principale.
    const hubs = prepared.bonds.map((item, bondIndex) =>
      strandControl(item.strands[0], current.bonds[bondIndex].strands[0], current.tension),
    )
    // Prima i filamenti secondari, poi i principali sopra.
    for (let order = FLUID_BIND_STRANDS - 1; order >= 0; order -= 1) {
      prepared.bonds.forEach((item, bondIndex) => {
        const bondState = current.bonds[bondIndex]
        const strand = item.strands[order]
        const strandState = bondState?.strands[order]
        if (!bondState?.born || !strand || !strandState || !context) return
        drawStrand(
          context, strand, strandState, bondState.growth, current, bondIndex * 16 + order,
          scale, amplitude, lightweight, order === 0 ? null : hubs[bondIndex],
        )
      })
    }
  }

  const signatureOf = (current: FluidBindState): string => {
    const q = (value: number, steps: number) => Math.round(value * steps)
    return [
      q(opacity, 40),
      q(current.low, 50),
      q(current.tension, 100),
      q(current.tremor, 40),
      q(current.spark, 30),
      current.tremorSeed,
      current.sparkSeed,
      ...current.bonds.map((bond) =>
        [
          bond.born ? 1 : 0,
          q(bond.growth, 200),
          ...bond.strands.map((strand) =>
            [
              q(strand.stiff, 30),
              q(strand.swell[0], 30),
              q(strand.swell[1], 30),
              q(strand.contraction[0], 30),
              q(strand.contraction[1], 30),
              ...strand.pulses.map((pulse) => q(fluidBindPulseProgress(pulse), 60)),
            ].join(':'),
          ),
        ].join('.'),
      ),
    ].join('|')
  }

  return {
    element: outputCanvas,
    isReady: () => prepared !== null,
    hasFailed: () => failed,
    setOpacity(value) {
      opacity = clamp(value)
      outputCanvas.style.opacity = String(opacity)
    },
    getMorphShapes: () => [],
    setMorphPattern(pattern) {
      outputCanvas.dataset.brainMorphPattern = pattern
    },
    setResourcePressure(active) {
      resourcePressure = active
      outputCanvas.dataset.brainResourcePressure = active ? 'true' : 'false'
    },
    setPerception(perception) {
      bioPerception = perception
      outputCanvas.dataset.brainBioRegime = perception.regime
    },
    setTransition() {
      // La transizione fra immagini è il crossfade esterno dell'host; in
      // uscita i ponti si assottigliano con l'opacità (`setOpacity`).
    },
    update(bands, settings: AppSettings, time, rhythm) {
      if (destroyed || failed || !context) return
      prepare(settings.lowPowerMode)
      if (!prepared || !state) return
      const elapsedMs = Number.isFinite(lastUpdateAt) ? clamp(time - lastUpdateAt, 0, 250) : 0
      lastUpdateAt = time
      counters.updates += 1
      const audible = isFluidBindAudible(bands, rhythm)
      if (audible) counters.audible += 1
      const amplitude = settings.softMode ? 0.72 : 1
      const pressure = bioPerception ? bioPerception.signals.perceptualPressure : null
      advanceFluidBindState(state, {
        bands,
        rhythm,
        elapsedMs,
        audible,
        profile: settings.motionProfile,
        pressure,
        amplitude,
      }, prepared.timings)
      const lightweight = settings.lowPowerMode || resourcePressure
      const frameMs = lightweight ? LIGHT_FRAME_MS : NORMAL_FRAME_MS
      if (time - lastDrawAt < frameMs) return
      // Immobilità come componente attiva: se nulla è cambiato il frame
      // precedente resta sullo schermo e non si ridisegna.
      const signature = signatureOf(state)
      if (signature === lastSignature) return
      lastSignature = signature
      lastDrawAt = time
      const renderStartedAt = performance.now()
      draw(amplitude, lightweight)
      counters.draws += 1
      outputCanvas.dataset.fluidBindGrowth = state.bonds.map((bond) => bond.growth.toFixed(2)).join(',')
      brainPerformanceMetrics.recordCanvasFrame(time, resourcePressure, performance.now() - renderStartedAt)
    },
    destroy() {
      if (state) {
        brainLog('render', 'Fluid Bind concluso', {
          frameId: pluginContext.scene.frameId,
          legamiNati: state.bonds.filter((bond) => bond.born).length,
          crescita: state.bonds.map((bond) => Number(bond.growth.toFixed(2))),
          filamenti: state.bonds.map((bond) => bond.strands.length),
          impulsi: state.pulseCount,
          eventi: state.eventCount,
          regime: bioPerception?.regime ?? null,
          chiamate: counters.updates,
          udibili: counters.audible,
          disegni: counters.draws,
        })
      }
      destroyed = true
      prepared = null
      state = null
      outputCanvas.width = 1
      outputCanvas.height = 1
      outputCanvas.remove()
    },
  }
}
