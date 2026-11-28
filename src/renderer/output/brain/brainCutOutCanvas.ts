import type { AppSettings, BandEnergies, MotionProfile } from '@shared/types'
import type { BrainRendererPluginContext } from './brainRendererPlugin'
import type { BrainRhythmState } from './brainRhythm'
import type { BrainSceneRendererController } from './brainSvgScene'
import type { BrainBioPerceptionState } from './brainBioPerception'
import { brainBioLocalMotionScale } from './brainBioVisualResponse'
import { brainLog, brainWarn } from './brainLog'
import { brainPerformanceMetrics } from './brainPerformanceMetrics'

// CUT-OUT — animazione per elementi separati con movimento minimo
// (brief in team/briefs/brief-cut-out-animation-2026-11-10.md, PIANO-062).
//
// Il raster viene scomposto UNA volta, alla preparazione, in pochi elementi
// indipendenti (zone di colore connesse, contrastate, non di sfondo) più una
// lastra di fondo in cui le parti coperte dagli elementi sono ricostruite
// per diffusione locale dei pixel vicini (decisione del Capo Supremo
// 2026-11-10: nessun inpainting generativo). A runtime si disegnano soltanto
// lastra + ritagli con trasformazioni minime attorno al loro perno.
//
// Tempo (decisione del Capo Supremo 2026-11-10, "gesti a evento"): un gesto
// parte soltanto su un evento musicale — beat per gli elementi della banda
// `low`, transiente di banda per `lowMid`/`mid`/`high` — muove UN solo
// elemento, si ferma e tiene la nuova posizione. La maggior parte degli
// eventi non produce nulla: l'irregolarità nasce dall'indice dell'evento,
// mai dall'orologio. In silenzio il tempo dei gesti non avanza.
//
// Autonomia (agents.md): segmentazione, perni, riempimento e tarature vivono
// solo qui. Non importare analisi di altri renderer.
// Check Camera: nessuna trasformazione dell'intero quadro; ogni elemento
// occupa al massimo `MAX_ELEMENT_AREA` del fotogramma e se ne muove uno
// alla volta. La pressione bio-percettiva modula solo l'ampiezza.
//
// Disp. Capo Supremo 2026-11-15: «i contorni devono essere più sfumati;
// inoltre tra i movimenti ci deve essere un fluido di colori e meno scattoso,
// ma il fluido di colori (psichedelico) dal contorno vecchio a quello nuovo
// darà la fluidità necessaria». Il contorno è sfumato su qualche pixel
// (`CUT_OUT_FEATHER_RADIUS`); la posa resta uno scatto sul colpo, e a ogni
// scatto una colla colorata tiene uniti i due contorni: tinta dentro la
// sagoma del pezzo sul contorno vecchio e filamenti colorati fra punti
// corrispondenti del contorno vecchio e di quello nuovo, che affiorano piano,
// si tendono e rientrano nel pezzo (vedi `cutOutFluidEnvelope`). Nasce solo
// da un gesto (quindi dalla musica): in silenzio non ne parte nessuna.

const NORMAL_WIDTH = 480
const NORMAL_HEIGHT = 270
const LOW_POWER_WIDTH = 320
const LOW_POWER_HEIGHT = 180
const GRID_COLUMNS = 80
const GRID_ROWS = 45
// Collaudo 2026-11-19 («troppo pochi oggetti»): con 6 gruppi le materie
// vicine si fondevano in zone troppo grandi o attaccate al bordo.
const CLUSTER_COUNT = 10
// Peso della luminanza nel raggruppamento delle celle, rispetto alla tinta:
// in RGB pieno le zone si dividono per ombreggiatura (un volto diventa
// quattro frammenti che si muovono l'uno rispetto all'altro, alterando
// l'identità della figura — brief §7). Con la luminanza attenuata una
// materia resta una zona sola anche dove la luce cambia.
const CLUSTER_LUMINANCE_WEIGHT = 0.25
const KMEANS_ITERATIONS = 8
const MIN_ELEMENT_AREA = 0.0015
// Un elemento più grande di così sarebbe il soggetto come blocco unico.
const MAX_ELEMENT_AREA = 0.14
const MIN_ELEMENT_CONTRAST = 0.06
const MAX_ELEMENT_SPAN_X = 0.4
const MAX_ELEMENT_SPAN_Y = 0.7
const MAX_RECTILINEAR_FILL = 0.85
// Disp. Capo Supremo 2026-11-15: «eviterei di fare movimenti sui visi».
// Le posizioni dei volti della passata sui volti (PIANO-063) non arrivano ai
// renderer: qui si stima la pelle per cella (regola RGB classica) e si
// scartano gli elementi che cadono per almeno `FACE_GUARD_SHARE` sulla
// pelle o sul suo anello di una cella (occhi, bocca, capelli a contatto).
const SKIN_CELL_SHARE = 0.5
const FACE_GUARD_CELLS = 1
// Collaudo 2026-11-19: con 0,25 la regola della pelle, che prende ogni tinta
// calda, scartava quasi tutto (7 immagini su 24 senza elementi, mediana 2).
const FACE_GUARD_SHARE = 0.5
// Secondo collaudo (2026-11-10, «sempre fermo, deve avere più dettaglio»):
// con 5 elementi e un gesto alla volta il quadro restava fermo a occhio.
// Collaudo 2026-11-19 («non anima, troppo pochi oggetti»): più elementi e
// più gesti sullo stesso colpo.
const NORMAL_MAX_ELEMENTS = 16
const LOW_POWER_MAX_ELEMENTS = 8
const NORMAL_MAX_CONCURRENT_GESTURES = 5
const LOW_POWER_MAX_CONCURRENT_GESTURES = 3
// Il regime modula l'ampiezza ma non la porta sotto questa quota: con 0,16
// (respiro profondo) i gesti scendevano sotto i 2 px, invisibili.
export const CUT_OUT_REGIME_AMPLITUDE_FLOOR = 0.6
const HINGE_MIN_ELONGATION = 1.7
const HINGE_MAX_ATTACHMENT = 0.6
// Sfumatura del contorno: due passate di media a scatola (quasi gaussiana),
// in pixel della risoluzione di lavoro (480 di larghezza → ~4× a schermo).
export const CUT_OUT_FEATHER_RADIUS = 3
const FEATHER_PASSES = 2
// La lastra copre anche l'alone sfumato, più un margine.
const HOLE_DILATION_PX = 2
// Fluido di colore fra contorno vecchio e nuovo (disp. 2026-11-15).
// Terzo giro («il fluido colori non deve espandere i suoi colori oltre il
// pezzo che muove, deve essere un fluido colloso con tanti filamenti
// colorati che collegano i due contorni»): nessuna maschera allargata. La
// tinta resta dentro la sagoma esatta del pezzo, sul contorno vecchio; fra
// punti corrispondenti dei due contorni si tendono filamenti colorati che
// poi rientrano nel pezzo.
// Disp. 2026-11-15 («effetto flash sul beat che non dovrebbe esserci, il
// fluido colore deve essere colla»): la colata non parte più piena sul
// colpo; sale e scende piano, più tenue e più lenta, come una colla.
export const CUT_OUT_FLUID_ALPHA = 0.3
const FLUID_RISE = 0.35
// Quarto giro («i fili devono essere più densi così sembrano
// sfilacciati»): molti più fili, sottili, con i capi sfrangiati attorno al
// contorno; disegnati a fasci per tinta (un tratto per fascio) per
// contenere il costo.
const NORMAL_FILAMENTS = 72
const LOW_POWER_FILAMENTS = 32
const FILAMENT_BUNDLES = 8
// Spessore base dei filamenti, in pixel della risoluzione di lavoro.
// Disp. 2026-11-19 («i filamenti più opachi e devono essere uno slime e
// devono portare il colore dominante della zona in un colore
// psichedelico»): fili spessi e pieni, con un riflesso lucido al centro e
// una goccia sul capo che si stacca dal contorno vecchio.
const FILAMENT_WIDTH = 2
// Opacità massima dei filamenti (prima 0,72, legata alla tinta).
export const CUT_OUT_FILAMENT_ALPHA = 0.95
// Scarto di tinta fra i fasci attorno al colore dominante, in gradi: la
// tinta resta quella della zona, il fascio la fa solo cangiare.
const SLIME_HUE_SPREAD = 36
// Sfrangiatura dei capi attorno al punto del contorno, in pixel.
const FILAMENT_FRAY_PX = 1.6
// Da questo punto della colata il capo sul contorno vecchio viene
// richiamato verso il pezzo, come una colla che si ritira.
const FILAMENT_RETRACT_FROM = 0.55
// Budget: il fluido si ridisegna a 30 fps (20 in low power) solo mentre
// scorre; ferma la colata si torna all'immobilità senza ridisegni.
const NORMAL_FLUID_FRAME_MS = 1_000 / 30
const LOW_POWER_FLUID_FRAME_MS = 1_000 / 20
const NORMAL_MAX_FLUIDS = 6
const LOW_POWER_MAX_FLUIDS = 4
const PROFILE_FLUID_BEATS: Record<MotionProfile, number> = { ambient: 2.4, dub: 1.8, techno: 1.4 }
const FLUID_MIN_MS = 600
const FLUID_MAX_MS = 2_200
// Limited animation: la posa avanza a passi, non a ogni frame. Quarto
// collaudo («sembra ANIMATRONIX»): a 12 passi con uscita morbida il moto si
// leggeva come parallasse. A 8 passi, senza ammorbidimento, è una sagoma
// che scatta e si ferma.
const NORMAL_STEP_MS = 1_000 / 8
const LOW_POWER_STEP_MS = 1_000 / 8
const SILENCE_ENERGY = 0.008

// Limiti dei gesti, in frazione della larghezza del fotogramma / radianti.
// Primo collaudo (2026-11-10, «non succede niente»): con 1,1% e 3,2° il
// gesto, moltiplicato per il regime (0,38 in decompressione), restava sotto
// i 10 px a schermo. Movimento minimo, ma percepibile.
// Collaudo 2026-11-19 («non anima»): da 2,4% / 6° a 3,5% / 9°.
const SLIDE_TRANSLATION_LIMIT = 0.035
const HINGE_ROTATION_LIMIT = (9 * Math.PI) / 180
const DETAIL_AMPLITUDE = 0.65

// Quarto collaudo (2026-11-10): il transiente massimo misurato in una
// sessione era 0,311 — con 0,32 le bande lowMid/mid/high non scattavano mai.
const TRANSIENT_FIRE = 0.18
const TRANSIENT_REARM = 0.07
// Quinto collaudo (2026-11-10, «deve fluttuare molto più secco, dare l'idea
// di movimento e stare sul beat»): ogni beat muove sempre gli elementi del
// corpo; i transienti aggiungono i dettagli con una loro probabilità.
const GESTURE_PROBABILITY: Record<CutOutBand, number> = {
  low: 1,
  lowMid: 0.6,
  mid: 0.5,
  high: 0.4,
}
const PROFILE_PROBABILITY: Record<MotionProfile, number> = { ambient: 0.7, dub: 1, techno: 1.15 }
// Il gesto è uno scatto che cade sul colpo e poi tiene la posa (quarto
// collaudo, «non segue il ritmo»): con 1–2 beat di durata il movimento si
// spalmava fra un colpo e l'altro.
// Secco: la posa cambia di colpo sul beat, senza transizione visibile.
const PROFILE_GESTURE_BEATS: Record<MotionProfile, number> = { ambient: 0, dub: 0, techno: 0 }
// Pausa minima fra l'inizio di un gesto e l'inizio del successivo: più corta
// del gesto, così due gesti possono sovrapporsi su elementi diversi.
const PROFILE_REST_BEATS: Record<MotionProfile, number> = { ambient: 1, dub: 0.5, techno: 0.5 }
const GESTURE_MIN_MS = 1
const GESTURE_MAX_MS = 450

export type CutOutBand = 'low' | 'lowMid' | 'mid' | 'high'
export type CutOutJoint = 'hinge' | 'slide'
export type CutOutPose = { dx: number; dy: number; rotation: number; scale: number }
type GridPoint = { x: number; y: number }

export type CutOutElementShape = {
  /** Celle della griglia occupate dall'elemento, buchi interni compresi. */
  cells: number[]
  area: number
  centroid: GridPoint
  pivot: GridPoint
  axis: GridPoint
  elongation: number
  joint: CutOutJoint
  band: CutOutBand
  color: [number, number, number]
}

export type CutOutSegmentation = {
  columns: number
  rows: number
  cellColors: Float32Array
  elements: CutOutElementShape[]
}

export type CutOutGesture = {
  element: number
  from: CutOutPose
  to: CutOutPose
  elapsedMs: number
  durationMs: number
}

export type CutOutAnimatorState = {
  seed: number
  poses: CutOutPose[]
  gestures: CutOutGesture[]
  restMs: number
  eventCounter: number
  lastBeatIndex: number | null
  transientArmed: Record<'lowMid' | 'mid' | 'high', boolean>
  lastMoved: number
  gestureCount: number
}

/** `lateMs`: quanto dopo il colpo l'evento è stato letto (frame lenti). */
export type CutOutEvent = { band: CutOutBand; strength: number; lateMs?: number }

export type CutOutAdvanceOptions = {
  audible: boolean
  allowNewGesture: boolean
  profile: MotionProfile
  beatDurationMs: number
  amplitudeScale: number
  maxConcurrent?: number
}

const REST_POSE: CutOutPose = { dx: 0, dy: 0, rotation: 0, scale: 1 }

function clamp(value: number, minimum = 0, maximum = 1): number {
  return Math.max(minimum, Math.min(maximum, value))
}

// Avalanche a interi: gli indici di evento sono piccoli e sequenziali, e un
// hash a bassa diffusione darebbe sempre lo stesso esito (skills.md).
export function cutOutHashUnit(seed: number, index: number, salt: number): number {
  let h = (seed ^ Math.imul(index + 1, 0x9e3779b1) ^ Math.imul(salt + 1, 0x85ebca77)) >>> 0
  h ^= h >>> 16
  h = Math.imul(h, 0x7feb352d)
  h ^= h >>> 15
  h = Math.imul(h, 0x846ca68b)
  h ^= h >>> 16
  return (h >>> 0) / 4_294_967_296
}

export function cutOutSeedFromText(text: string): number {
  let h = 0x811c9dc5
  for (let index = 0; index < text.length; index += 1) {
    h = Math.imul(h ^ text.charCodeAt(index), 0x01000193)
  }
  return h >>> 0
}

// --- Analisi del raster (solo preparazione) --------------------------------

function computeCellColors(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  columns: number,
  rows: number,
): Float32Array {
  const sums = new Float64Array(columns * rows * 3)
  const counts = new Uint32Array(columns * rows)
  for (let y = 0; y < height; y += 1) {
    const cy = Math.min(rows - 1, Math.floor((y * rows) / height))
    for (let x = 0; x < width; x += 1) {
      const cx = Math.min(columns - 1, Math.floor((x * columns) / width))
      const cell = cy * columns + cx
      const pixel = (y * width + x) * 4
      sums[cell * 3] += data[pixel]
      sums[cell * 3 + 1] += data[pixel + 1]
      sums[cell * 3 + 2] += data[pixel + 2]
      counts[cell] += 1
    }
  }
  const colors = new Float32Array(columns * rows * 3)
  for (let cell = 0; cell < counts.length; cell += 1) {
    const count = Math.max(1, counts[cell])
    colors[cell * 3] = sums[cell * 3] / count
    colors[cell * 3 + 1] = sums[cell * 3 + 1] / count
    colors[cell * 3 + 2] = sums[cell * 3 + 2] / count
  }
  return colors
}

/** Pelle in luce naturale (regola RGB di Kovač, Peer e Solina). */
export function isCutOutSkinPixel(r: number, g: number, b: number): boolean {
  return (
    r > 95 && g > 40 && b > 20 &&
    Math.max(r, g, b) - Math.min(r, g, b) > 15 &&
    Math.abs(r - g) > 15 && r > g && r > b
  )
}

/** Celle di pelle più il loro anello: nessun elemento mobile qui sopra. */
export function computeCutOutFaceGuard(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  columns: number,
  rows: number,
): Uint8Array {
  const skin = new Uint32Array(columns * rows)
  const counts = new Uint32Array(columns * rows)
  for (let y = 0; y < height; y += 1) {
    const cy = Math.min(rows - 1, Math.floor((y * rows) / height))
    for (let x = 0; x < width; x += 1) {
      const cell = cy * columns + Math.min(columns - 1, Math.floor((x * columns) / width))
      const pixel = (y * width + x) * 4
      counts[cell] += 1
      if (isCutOutSkinPixel(data[pixel], data[pixel + 1], data[pixel + 2])) skin[cell] += 1
    }
  }
  const guard = new Uint8Array(columns * rows)
  for (let cell = 0; cell < guard.length; cell += 1) {
    if (counts[cell] === 0 || skin[cell] / counts[cell] < SKIN_CELL_SHARE) continue
    const x = cell % columns
    const y = (cell - x) / columns
    for (let oy = -FACE_GUARD_CELLS; oy <= FACE_GUARD_CELLS; oy += 1) {
      for (let ox = -FACE_GUARD_CELLS; ox <= FACE_GUARD_CELLS; ox += 1) {
        const nx = x + ox
        const ny = y + oy
        if (nx >= 0 && ny >= 0 && nx < columns && ny < rows) guard[ny * columns + nx] = 1
      }
    }
  }
  return guard
}

function colorDistanceSquared(
  colors: ArrayLike<number>,
  offset: number,
  r: number,
  g: number,
  b: number,
): number {
  const dr = colors[offset] - r
  const dg = colors[offset + 1] - g
  const db = colors[offset + 2] - b
  return dr * dr + dg * dg + db * db
}

/** Spazio opponente: luminanza attenuata, due assi di tinta pieni. */
function toClusterSpace(rgb: Float32Array, cellCount: number): Float32Array {
  const space = new Float32Array(cellCount * 3)
  for (let cell = 0; cell < cellCount; cell += 1) {
    const r = rgb[cell * 3]
    const g = rgb[cell * 3 + 1]
    const b = rgb[cell * 3 + 2]
    space[cell * 3] = (0.299 * r + 0.587 * g + 0.114 * b) * CLUSTER_LUMINANCE_WEIGHT
    space[cell * 3 + 1] = r - g
    space[cell * 3 + 2] = (r + g) / 2 - b
  }
  return space
}

function clusterCells(rgb: Float32Array, cellCount: number): Uint8Array {
  const colors = toClusterSpace(rgb, cellCount)
  const luminance = new Float32Array(cellCount)
  const order: number[] = []
  for (let cell = 0; cell < cellCount; cell += 1) {
    luminance[cell] = colors[cell * 3]
    order.push(cell)
  }
  order.sort((left, right) => luminance[left] - luminance[right])
  // Inizializzazione deterministica sui quantili di luminanza: stesso raster,
  // stessi elementi, nessun tremolio fra un'istanza e l'altra.
  const centroids = new Float32Array(CLUSTER_COUNT * 3)
  for (let k = 0; k < CLUSTER_COUNT; k += 1) {
    const cell = order[Math.min(cellCount - 1, Math.floor(((k + 0.5) / CLUSTER_COUNT) * cellCount))]
    centroids[k * 3] = colors[cell * 3]
    centroids[k * 3 + 1] = colors[cell * 3 + 1]
    centroids[k * 3 + 2] = colors[cell * 3 + 2]
  }
  const labels = new Uint8Array(cellCount)
  const sums = new Float64Array(CLUSTER_COUNT * 3)
  const counts = new Uint32Array(CLUSTER_COUNT)
  for (let iteration = 0; iteration < KMEANS_ITERATIONS; iteration += 1) {
    sums.fill(0)
    counts.fill(0)
    for (let cell = 0; cell < cellCount; cell += 1) {
      let best = 0
      let bestDistance = Number.POSITIVE_INFINITY
      for (let k = 0; k < CLUSTER_COUNT; k += 1) {
        const distance = colorDistanceSquared(
          centroids,
          k * 3,
          colors[cell * 3],
          colors[cell * 3 + 1],
          colors[cell * 3 + 2],
        )
        if (distance < bestDistance) {
          bestDistance = distance
          best = k
        }
      }
      labels[cell] = best
      sums[best * 3] += colors[cell * 3]
      sums[best * 3 + 1] += colors[cell * 3 + 1]
      sums[best * 3 + 2] += colors[cell * 3 + 2]
      counts[best] += 1
    }
    for (let k = 0; k < CLUSTER_COUNT; k += 1) {
      if (counts[k] === 0) continue
      centroids[k * 3] = sums[k * 3] / counts[k]
      centroids[k * 3 + 1] = sums[k * 3 + 1] / counts[k]
      centroids[k * 3 + 2] = sums[k * 3 + 2] / counts[k]
    }
  }
  return labels
}

function labelComponents(
  labels: Uint8Array,
  columns: number,
  rows: number,
): { components: Int32Array; sizes: number[] } {
  const components = new Int32Array(columns * rows).fill(-1)
  const sizes: number[] = []
  const stack: number[] = []
  for (let start = 0; start < components.length; start += 1) {
    if (components[start] >= 0) continue
    const id = sizes.length
    let size = 0
    components[start] = id
    stack.push(start)
    while (stack.length > 0) {
      const cell = stack.pop() as number
      size += 1
      const x = cell % columns
      const y = (cell - x) / columns
      const neighbors = [
        x > 0 ? cell - 1 : -1,
        x < columns - 1 ? cell + 1 : -1,
        y > 0 ? cell - columns : -1,
        y < rows - 1 ? cell + columns : -1,
      ]
      for (const neighbor of neighbors) {
        if (neighbor < 0 || components[neighbor] >= 0) continue
        if (labels[neighbor] !== labels[cell]) continue
        components[neighbor] = id
        stack.push(neighbor)
      }
    }
    sizes.push(size)
  }
  return { components, sizes }
}

/** Celle della componente più i buchi completamente racchiusi. */
function fillEnclosedHoles(
  memberCells: number[],
  columns: number,
  rows: number,
): number[] {
  let minX = columns
  let minY = rows
  let maxX = -1
  let maxY = -1
  for (const cell of memberCells) {
    const x = cell % columns
    const y = (cell - x) / columns
    minX = Math.min(minX, x)
    maxX = Math.max(maxX, x)
    minY = Math.min(minY, y)
    maxY = Math.max(maxY, y)
  }
  const boxWidth = maxX - minX + 1
  const boxHeight = maxY - minY + 1
  const member = new Uint8Array(boxWidth * boxHeight)
  for (const cell of memberCells) {
    const x = cell % columns
    const y = (cell - x) / columns
    member[(y - minY) * boxWidth + (x - minX)] = 1
  }
  const outside = new Uint8Array(boxWidth * boxHeight)
  const stack: number[] = []
  const seed = (index: number): void => {
    if (member[index] || outside[index]) return
    outside[index] = 1
    stack.push(index)
  }
  for (let x = 0; x < boxWidth; x += 1) {
    seed(x)
    seed((boxHeight - 1) * boxWidth + x)
  }
  for (let y = 0; y < boxHeight; y += 1) {
    seed(y * boxWidth)
    seed(y * boxWidth + boxWidth - 1)
  }
  while (stack.length > 0) {
    const index = stack.pop() as number
    const x = index % boxWidth
    const y = (index - x) / boxWidth
    if (x > 0) seed(index - 1)
    if (x < boxWidth - 1) seed(index + 1)
    if (y > 0) seed(index - boxWidth)
    if (y < boxHeight - 1) seed(index + boxWidth)
  }
  const filled: number[] = []
  for (let index = 0; index < member.length; index += 1) {
    if (outside[index]) continue
    const x = index % boxWidth
    const y = (index - x) / boxWidth
    filled.push((y + minY) * columns + (x + minX))
  }
  return filled
}

type Candidate = {
  cells: number[]
  inside: Set<number>
  score: number
  area: number
  contrast: number
  color: [number, number, number]
  component: number
}

function describeShape(
  candidate: Candidate,
  components: Int32Array,
  columns: number,
  rows: number,
): Omit<CutOutElementShape, 'band'> {
  let sumX = 0
  let sumY = 0
  for (const cell of candidate.cells) {
    const x = cell % columns
    sumX += x + 0.5
    sumY += (cell - x) / columns + 0.5
  }
  const count = candidate.cells.length
  const centroid = { x: sumX / count, y: sumY / count }
  let xx = 0
  let yy = 0
  let xy = 0
  for (const cell of candidate.cells) {
    const x = cell % columns
    const dx = x + 0.5 - centroid.x
    const dy = (cell - x) / columns + 0.5 - centroid.y
    xx += dx * dx
    yy += dy * dy
    xy += dx * dy
  }
  xx /= count
  yy /= count
  xy /= count
  const trace = xx + yy
  const gap = Math.sqrt(Math.max(0, ((xx - yy) / 2) ** 2 + xy * xy))
  const major = trace / 2 + gap
  const minor = Math.max(1e-6, trace / 2 - gap)
  const angle = 0.5 * Math.atan2(2 * xy, xx - yy)
  const axis = { x: Math.cos(angle), y: Math.sin(angle) }
  const elongation = Math.sqrt(major / minor)

  // Perno: il tratto di contorno condiviso con la zona confinante più
  // estesa, cioè il punto in cui l'elemento "si attacca" al resto.
  const sharedByNeighbor = new Map<number, { count: number; x: number; y: number }>()
  let boundaryEdges = 0
  for (const cell of candidate.cells) {
    const x = cell % columns
    const y = (cell - x) / columns
    const neighbors = [
      x > 0 ? cell - 1 : -1,
      x < columns - 1 ? cell + 1 : -1,
      y > 0 ? cell - columns : -1,
      y < rows - 1 ? cell + columns : -1,
    ]
    for (const neighbor of neighbors) {
      if (neighbor < 0 || candidate.inside.has(neighbor)) continue
      boundaryEdges += 1
      const owner = components[neighbor]
      const entry = sharedByNeighbor.get(owner) ?? { count: 0, x: 0, y: 0 }
      entry.count += 1
      entry.x += x + 0.5
      entry.y += y + 0.5
      sharedByNeighbor.set(owner, entry)
    }
  }
  let attachment: { count: number; x: number; y: number } | null = null
  for (const entry of sharedByNeighbor.values()) {
    if (!attachment || entry.count > attachment.count) attachment = entry
  }
  const attachmentShare = attachment && boundaryEdges > 0 ? attachment.count / boundaryEdges : 1
  const pivot = attachment
    ? { x: attachment.x / attachment.count, y: attachment.y / attachment.count }
    : centroid
  const joint: CutOutJoint =
    elongation >= HINGE_MIN_ELONGATION && attachmentShare <= HINGE_MAX_ATTACHMENT ? 'hinge' : 'slide'
  return {
    cells: candidate.cells,
    area: candidate.area,
    centroid,
    pivot: joint === 'hinge' ? pivot : centroid,
    axis,
    elongation,
    joint,
    color: candidate.color,
  }
}

/** Banda per rango di area: il corpo risponde al basso, i dettagli all'alto. */
export function cutOutBandForRank(rank: number, count: number): CutOutBand {
  const position = count > 1 ? rank / count : 0
  if (position < 0.2) return 'low'
  if (position < 0.45) return 'lowMid'
  if (position < 0.7) return 'mid'
  return 'high'
}

export function segmentCutOutElements(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  maxElements: number,
  columns = GRID_COLUMNS,
  rows = GRID_ROWS,
): CutOutSegmentation {
  const cellCount = columns * rows
  const cellColors = computeCellColors(data, width, height, columns, rows)
  const faceGuard = computeCutOutFaceGuard(data, width, height, columns, rows)
  const labels = clusterCells(cellColors, cellCount)
  const { components, sizes } = labelComponents(labels, columns, rows)
  const members: number[][] = sizes.map(() => [])
  for (let cell = 0; cell < cellCount; cell += 1) members[components[cell]].push(cell)

  const centerX = columns / 2
  const centerY = rows / 2
  const maxDistance = Math.hypot(centerX, centerY)
  const candidates: Candidate[] = []
  for (let component = 0; component < sizes.length; component += 1) {
    const rawArea = sizes[component] / cellCount
    if (rawArea < MIN_ELEMENT_AREA || rawArea > MAX_ELEMENT_AREA) continue
    let minX = columns
    let maxX = -1
    let minY = rows
    let maxY = -1
    for (const cell of members[component]) {
      const x = cell % columns
      const y = (cell - x) / columns
      minX = Math.min(minX, x)
      maxX = Math.max(maxX, x)
      minY = Math.min(minY, y)
      maxY = Math.max(maxY, y)
    }
    // Una zona attaccata al bordo è sfondo o terreno, e muovendosi aprirebbe
    // un vuoto sul bordo; una zona che attraversa il quadro è una fascia di
    // paesaggio (orizzonte, cielo); una zona che riempie quasi tutto il suo
    // riquadro è costruita (porta, vetro, pannello) e non si articola.
    // Muoverle sarebbe un movimento estraneo alla composizione (brief §3, §7).
    // Misurato su 24 raster reali (PIANO-062 §6): ammettere il contatto con
    // un bordo portava dentro pezzi di terreno, non figure.
    if (minX === 0 || minY === 0 || maxX === columns - 1 || maxY === rows - 1) continue
    const spanX = maxX - minX + 1
    const spanY = maxY - minY + 1
    if (spanX > columns * MAX_ELEMENT_SPAN_X || spanY > rows * MAX_ELEMENT_SPAN_Y) continue
    if (sizes[component] / (spanX * spanY) > MAX_RECTILINEAR_FILL) continue
    const cells = fillEnclosedHoles(members[component], columns, rows)
    const area = cells.length / cellCount
    if (area > MAX_ELEMENT_AREA) continue
    // Niente movimenti sui visi (disp. 2026-11-15).
    let guarded = 0
    for (const cell of cells) guarded += faceGuard[cell]
    if (guarded / cells.length >= FACE_GUARD_SHARE) continue
    const inside = new Set(cells)
    let r = 0
    let g = 0
    let b = 0
    let sumX = 0
    let sumY = 0
    for (const cell of cells) {
      r += cellColors[cell * 3]
      g += cellColors[cell * 3 + 1]
      b += cellColors[cell * 3 + 2]
      const x = cell % columns
      sumX += x + 0.5
      sumY += (cell - x) / columns + 0.5
    }
    r /= cells.length
    g /= cells.length
    b /= cells.length
    let outR = 0
    let outG = 0
    let outB = 0
    let outCount = 0
    for (const cell of cells) {
      const x = cell % columns
      const y = (cell - x) / columns
      const neighbors = [
        x > 0 ? cell - 1 : -1,
        x < columns - 1 ? cell + 1 : -1,
        y > 0 ? cell - columns : -1,
        y < rows - 1 ? cell + columns : -1,
      ]
      for (const neighbor of neighbors) {
        if (neighbor < 0 || inside.has(neighbor)) continue
        outR += cellColors[neighbor * 3]
        outG += cellColors[neighbor * 3 + 1]
        outB += cellColors[neighbor * 3 + 2]
        outCount += 1
      }
    }
    if (outCount === 0) continue
    const contrast =
      Math.sqrt(colorDistanceSquared([outR / outCount, outG / outCount, outB / outCount], 0, r, g, b)) /
      441.7
    if (contrast < MIN_ELEMENT_CONTRAST) continue
    const centrality =
      1 - (0.5 * Math.hypot(sumX / cells.length - centerX, sumY / cells.length - centerY)) / maxDistance
    candidates.push({
      cells,
      inside,
      area,
      contrast,
      color: [r, g, b],
      component,
      score: contrast * Math.sqrt(area) * centrality,
    })
  }
  candidates.sort((left, right) => right.score - left.score)
  const owned = new Uint8Array(cellCount)
  const selected: Candidate[] = []
  for (const candidate of candidates) {
    if (selected.length >= maxElements) break
    if (candidate.cells.some((cell) => owned[cell])) continue
    for (const cell of candidate.cells) owned[cell] = 1
    selected.push(candidate)
  }
  // Ordine di profondità: i più estesi dietro, i dettagli davanti. La banda
  // segue lo stesso rango: il corpo risponde al basso, i dettagli all'alto.
  selected.sort((left, right) => right.area - left.area)
  const elements = selected.map((candidate, index) => ({
    ...describeShape(candidate, components, columns, rows),
    band: cutOutBandForRank(index, selected.length),
  }))
  return { columns, rows, cellColors, elements }
}

/**
 * Alfa al pixel dell'elemento: pieno dentro, vuoto fuori, e lungo il bordo
 * fra le celle ogni pixel va al lato il cui colore gli somiglia di più — il
 * contorno segue la materia del raster, non la griglia.
 */
export function buildCutOutAlpha(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  segmentation: CutOutSegmentation,
  element: CutOutElementShape,
): Uint8ClampedArray {
  const { columns, rows, cellColors } = segmentation
  const inside = new Uint8Array(columns * rows)
  for (const cell of element.cells) inside[cell] = 1
  // Per ogni cella di bordo: colore medio delle celle esterne nel suo 3×3.
  const outsideColor = new Float32Array(columns * rows * 3)
  const boundary = new Uint8Array(columns * rows)
  for (let cell = 0; cell < columns * rows; cell += 1) {
    const x = cell % columns
    const y = (cell - x) / columns
    let r = 0
    let g = 0
    let b = 0
    let count = 0
    let mixed = false
    for (let oy = -1; oy <= 1; oy += 1) {
      for (let ox = -1; ox <= 1; ox += 1) {
        const nx = x + ox
        const ny = y + oy
        if (nx < 0 || ny < 0 || nx >= columns || ny >= rows) continue
        const neighbor = ny * columns + nx
        if (inside[neighbor] !== inside[cell]) mixed = true
        if (inside[neighbor]) continue
        r += cellColors[neighbor * 3]
        g += cellColors[neighbor * 3 + 1]
        b += cellColors[neighbor * 3 + 2]
        count += 1
      }
    }
    if (!mixed || count === 0) continue
    boundary[cell] = 1
    outsideColor[cell * 3] = r / count
    outsideColor[cell * 3 + 1] = g / count
    outsideColor[cell * 3 + 2] = b / count
  }
  const [er, eg, eb] = element.color
  const hard = new Uint8ClampedArray(width * height)
  for (let y = 0; y < height; y += 1) {
    const cy = Math.min(rows - 1, Math.floor((y * rows) / height))
    for (let x = 0; x < width; x += 1) {
      const cx = Math.min(columns - 1, Math.floor((x * columns) / width))
      const cell = cy * columns + cx
      const index = y * width + x
      if (!boundary[cell]) {
        hard[index] = inside[cell] ? 255 : 0
        continue
      }
      const pixel = index * 4
      const pr = data[pixel]
      const pg = data[pixel + 1]
      const pb = data[pixel + 2]
      const toElement = (pr - er) ** 2 + (pg - eg) ** 2 + (pb - eb) ** 2
      const toOutside = colorDistanceSquared(outsideColor, cell * 3, pr, pg, pb)
      hard[index] = toElement <= toOutside ? 255 : 0
    }
  }
  // Contorno sfumato (disp. 2026-11-15): non più un pixel di bordo.
  return featherCutOutAlpha(hard, width, height, CUT_OUT_FEATHER_RADIUS, FEATHER_PASSES)
}

/** Media a scatola separabile, ripetuta `passes` volte (≈ gaussiana). */
export function featherCutOutAlpha(
  alpha: Uint8ClampedArray,
  width: number,
  height: number,
  radius: number,
  passes = 1,
): Uint8ClampedArray {
  let current: ArrayLike<number> = alpha
  const horizontal = new Float32Array(width * height)
  let result = new Uint8ClampedArray(width * height)
  for (let pass = 0; pass < passes; pass += 1) {
    for (let y = 0; y < height; y += 1) {
      const row = y * width
      let sum = 0
      let count = 0
      for (let x = 0; x <= Math.min(width - 1, radius); x += 1) {
        sum += current[row + x]
        count += 1
      }
      for (let x = 0; x < width; x += 1) {
        horizontal[row + x] = sum / count
        const enter = x + radius + 1
        const leave = x - radius
        if (enter < width) {
          sum += current[row + enter]
          count += 1
        }
        if (leave >= 0) {
          sum -= current[row + leave]
          count -= 1
        }
      }
    }
    const next = new Uint8ClampedArray(width * height)
    for (let x = 0; x < width; x += 1) {
      let sum = 0
      let count = 0
      for (let y = 0; y <= Math.min(height - 1, radius); y += 1) {
        sum += horizontal[y * width + x]
        count += 1
      }
      for (let y = 0; y < height; y += 1) {
        next[y * width + x] = Math.round(sum / count)
        const enter = y + radius + 1
        const leave = y - radius
        if (enter < height) {
          sum += horizontal[enter * width + x]
          count += 1
        }
        if (leave >= 0) {
          sum -= horizontal[leave * width + x]
          count -= 1
        }
      }
    }
    result = next
    current = next
  }
  return result
}

export function dilateCutOutAlpha(
  alpha: Uint8ClampedArray,
  width: number,
  height: number,
  radius: number,
): Uint8ClampedArray {
  const horizontal = new Uint8ClampedArray(alpha.length)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let value = 0
      for (let ox = -radius; ox <= radius; ox += 1) {
        const nx = x + ox
        if (nx >= 0 && nx < width) value = Math.max(value, alpha[y * width + nx])
      }
      horizontal[y * width + x] = value
    }
  }
  const result = new Uint8ClampedArray(alpha.length)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let value = 0
      for (let oy = -radius; oy <= radius; oy += 1) {
        const ny = y + oy
        if (ny >= 0 && ny < height) value = Math.max(value, horizontal[ny * width + x])
      }
      result[y * width + x] = value
    }
  }
  return result
}

/**
 * Ricostruzione delle parti coperte: le celle degli elementi (più un anello)
 * sono ignote e vengono riempite a cipolla con la media delle celle note
 * vicine. Economico, deterministico, fatto una volta per immagine.
 */
export function fillCutOutGrid(
  cellColors: Float32Array,
  unknown: Uint8Array,
  columns: number,
  rows: number,
): Float32Array {
  const filled = Float32Array.from(cellColors)
  const known = new Uint8Array(unknown.length)
  let remaining = 0
  for (let cell = 0; cell < unknown.length; cell += 1) {
    known[cell] = unknown[cell] ? 0 : 1
    if (unknown[cell]) remaining += 1
  }
  if (remaining === unknown.length) {
    // Nessun riferimento noto: si usa la media dell'intero fotogramma.
    const mean = [0, 0, 0]
    for (let cell = 0; cell < unknown.length; cell += 1) {
      for (let channel = 0; channel < 3; channel += 1) mean[channel] += cellColors[cell * 3 + channel]
    }
    for (let cell = 0; cell < unknown.length; cell += 1) {
      for (let channel = 0; channel < 3; channel += 1) {
        filled[cell * 3 + channel] = mean[channel] / unknown.length
      }
    }
    return filled
  }
  while (remaining > 0) {
    const ring: number[] = []
    for (let cell = 0; cell < unknown.length; cell += 1) {
      if (known[cell]) continue
      const x = cell % columns
      const y = (cell - x) / columns
      let r = 0
      let g = 0
      let b = 0
      let count = 0
      for (let oy = -1; oy <= 1; oy += 1) {
        for (let ox = -1; ox <= 1; ox += 1) {
          const nx = x + ox
          const ny = y + oy
          if (nx < 0 || ny < 0 || nx >= columns || ny >= rows) continue
          const neighbor = ny * columns + nx
          if (!known[neighbor]) continue
          r += filled[neighbor * 3]
          g += filled[neighbor * 3 + 1]
          b += filled[neighbor * 3 + 2]
          count += 1
        }
      }
      if (count === 0) continue
      filled[cell * 3] = r / count
      filled[cell * 3 + 1] = g / count
      filled[cell * 3 + 2] = b / count
      ring.push(cell)
    }
    if (ring.length === 0) break
    for (const cell of ring) known[cell] = 1
    remaining -= ring.length
  }
  return filled
}

function sampleGrid(
  grid: Float32Array,
  columns: number,
  rows: number,
  gx: number,
  gy: number,
  channel: number,
): number {
  const x = clamp(gx, 0, columns - 1)
  const y = clamp(gy, 0, rows - 1)
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const x1 = Math.min(columns - 1, x0 + 1)
  const y1 = Math.min(rows - 1, y0 + 1)
  const tx = x - x0
  const ty = y - y0
  const top = grid[(y0 * columns + x0) * 3 + channel] * (1 - tx) + grid[(y0 * columns + x1) * 3 + channel] * tx
  const bottom =
    grid[(y1 * columns + x0) * 3 + channel] * (1 - tx) + grid[(y1 * columns + x1) * 3 + channel] * tx
  return top * (1 - ty) + bottom * ty
}

/** Lastra di fondo: raster originale, con le zone degli elementi ricostruite. */
export function buildCutOutPlate(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  segmentation: CutOutSegmentation,
  holeAlpha: Uint8ClampedArray,
): Uint8ClampedArray {
  const { columns, rows, cellColors } = segmentation
  const unknown = new Uint8Array(columns * rows)
  for (const element of segmentation.elements) {
    for (const cell of element.cells) {
      const x = cell % columns
      const y = (cell - x) / columns
      for (let oy = -1; oy <= 1; oy += 1) {
        for (let ox = -1; ox <= 1; ox += 1) {
          const nx = x + ox
          const ny = y + oy
          if (nx >= 0 && ny >= 0 && nx < columns && ny < rows) unknown[ny * columns + nx] = 1
        }
      }
    }
  }
  const filled = fillCutOutGrid(cellColors, unknown, columns, rows)
  const plate = Uint8ClampedArray.from(data)
  for (let y = 0; y < height; y += 1) {
    const gy = ((y + 0.5) * rows) / height - 0.5
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x
      const weight = holeAlpha[index] / 255
      if (weight <= 0) continue
      const gx = ((x + 0.5) * columns) / width - 0.5
      const pixel = index * 4
      for (let channel = 0; channel < 3; channel += 1) {
        const fill = sampleGrid(filled, columns, rows, gx, gy, channel)
        plate[pixel + channel] = data[pixel + channel] * (1 - weight) + fill * weight
      }
      plate[pixel + 3] = 255
    }
  }
  return plate
}

// --- Gesti a evento (runtime, puro) ----------------------------------------

export function createCutOutAnimatorState(seed: number, elementCount: number): CutOutAnimatorState {
  return {
    seed,
    poses: Array.from({ length: elementCount }, () => ({ ...REST_POSE })),
    gestures: [],
    restMs: Number.POSITIVE_INFINITY,
    eventCounter: 0,
    lastBeatIndex: null,
    transientArmed: { lowMid: true, mid: true, high: true },
    lastMoved: -1,
    gestureCount: 0,
  }
}

/**
 * Eventi musicali di questo frame, raccolti PRIMA del frame pacing: beat per
 * la banda `low`, fronte di salita del transiente per le altre bande.
 */
export function detectCutOutEvents(
  state: CutOutAnimatorState,
  rhythm: BrainRhythmState | undefined,
): CutOutEvent[] {
  if (!rhythm) return []
  const events: CutOutEvent[] = []
  if (state.lastBeatIndex === null) {
    state.lastBeatIndex = rhythm.beatIndex
  } else if (rhythm.beatIndex !== state.lastBeatIndex) {
    state.lastBeatIndex = rhythm.beatIndex
    if (rhythm.active !== false) {
      events.push({
        band: 'low',
        strength: clamp(Math.max(rhythm.beatPulse, rhythm.kickEnvelope, rhythm.bandTransients.low)),
        // `beatPhase` qui serve solo a misurare il ritardo di lettura del
        // colpo, non a muovere nulla (Check Beatmatch).
        lateMs: clamp(rhythm.beatPhase, 0, 0.5) * rhythm.beatDurationMs,
      })
    }
  }
  for (const band of ['lowMid', 'mid', 'high'] as const) {
    const value = rhythm.bandTransients[band]
    if (state.transientArmed[band] && value >= TRANSIENT_FIRE) {
      state.transientArmed[band] = false
      if (rhythm.active !== false) events.push({ band, strength: clamp(value) })
    } else if (!state.transientArmed[band] && value <= TRANSIENT_REARM) {
      state.transientArmed[band] = true
    }
  }
  return events
}

/**
 * Fluttuazione secca: a ogni gesto l'elemento passa dall'altra parte della
 * posa di riposo (+a → −a → +a…), così non deriva e il colpo successivo si
 * legge come un controtempo del precedente.
 */
export function planCutOutTarget(
  state: CutOutAnimatorState,
  element: CutOutElementShape,
  current: CutOutPose,
  strength: number,
  amplitudeScale: number,
): CutOutPose {
  const detail = element.band === 'mid' || element.band === 'high' ? DETAIL_AMPLITUDE : 1
  const amplitude = clamp((0.6 + 0.4 * clamp(strength)) * amplitudeScale * detail, 0, 1)
  const currentSide = element.joint === 'hinge'
    ? Math.sign(current.rotation)
    : Math.sign(current.dx * element.axis.x + current.dy * element.axis.y)
  const sign = currentSide !== 0
    ? -currentSide
    : cutOutHashUnit(state.seed, state.eventCounter, 13) < 0.5 ? -1 : 1
  if (element.joint === 'hinge') {
    return { dx: 0, dy: 0, rotation: sign * amplitude * HINGE_ROTATION_LIMIT, scale: 1 }
  }
  // Nessuna variazione di scala: si leggeva come uno zoom (ANIMATRONIX).
  const offset = sign * amplitude * SLIDE_TRANSLATION_LIMIT
  return { dx: element.axis.x * offset, dy: element.axis.y * offset, rotation: 0, scale: 1 }
}

export function cutOutGestureDurationMs(profile: MotionProfile, beatDurationMs: number): number {
  return clamp(PROFILE_GESTURE_BEATS[profile] * beatDurationMs, GESTURE_MIN_MS, GESTURE_MAX_MS)
}

/**
 * Avanza i gesti. Senza audio non avanza nulla e nessun evento viene
 * considerato. Ogni beat muove sempre fino a `maxConcurrent` elementi del
 * corpo (bande `low`/`lowMid`), a rotazione, mai tutti; i transienti di
 * `mid`/`high` muovono un dettaglio ciascuno, con una pausa minima.
 */
export function advanceCutOutAnimator(
  state: CutOutAnimatorState,
  elements: readonly CutOutElementShape[],
  events: readonly CutOutEvent[],
  elapsedMs: number,
  options: CutOutAdvanceOptions,
): void {
  if (!options.audible) return
  state.gestures = state.gestures.filter((gesture) => {
    gesture.elapsedMs += elapsedMs
    if (gesture.elapsedMs < gesture.durationMs) return true
    state.poses[gesture.element] = { ...gesture.to }
    return false
  })
  state.restMs += elapsedMs
  if (!options.allowNewGesture || elements.length === 0) return
  // Mai tutti gli elementi insieme (brief §4): resta sempre un elemento fermo.
  const perBeat = Math.min(options.maxConcurrent ?? 1, Math.max(1, elements.length - 1))
  const moving = new Set(state.gestures.map((gesture) => gesture.element))
  for (const event of events) {
    const onBeat = event.band === 'low'
    if (!onBeat && state.restMs < PROFILE_REST_BEATS[options.profile] * options.beatDurationMs) continue
    const candidates: number[] = []
    elements.forEach((element, index) => {
      const inBand = onBeat
        ? element.band === 'low' || element.band === 'lowMid'
        : element.band === event.band
      if (inBand && !moving.has(index)) candidates.push(index)
    })
    if (candidates.length === 0) continue
    state.eventCounter += 1
    const probability = Math.min(1, GESTURE_PROBABILITY[event.band] * PROFILE_PROBABILITY[options.profile])
    if (cutOutHashUnit(state.seed, state.eventCounter, 3) >= probability) continue
    const count = onBeat ? Math.min(perBeat, candidates.length) : 1
    // A rotazione: a ogni colpo parte da un elemento diverso.
    const offset = Math.floor(cutOutHashUnit(state.seed, state.eventCounter, 7) * candidates.length)
    for (let pick = 0; pick < count; pick += 1) {
      const index = candidates[(offset + pick) % candidates.length]
      const from = { ...sampleCutOutPose(state, index) }
      state.gestures.push({
        element: index,
        from,
        to: planCutOutTarget(state, elements[index], from, event.strength, options.amplitudeScale),
        // Un beat letto in ritardo (passthrough a pochi fps) fa partire il
        // gesto già avanzato del ritardo: arriva comunque in tempo col colpo.
        elapsedMs: Math.max(0, event.lateMs ?? 0),
        durationMs: cutOutGestureDurationMs(options.profile, options.beatDurationMs),
      })
      moving.add(index)
      state.lastMoved = index
      state.gestureCount += 1
    }
    if (!onBeat) state.restMs = 0
  }
}

/** Posa corrente, campionata a passi (limited animation) se `stepMs > 0`. */
export function sampleCutOutPose(
  state: CutOutAnimatorState,
  index: number,
  stepMs = 0,
): CutOutPose {
  const gesture = state.gestures.find((candidate) => candidate.element === index)
  if (!gesture) return state.poses[index]
  const elapsed = stepMs > 0 ? Math.floor(gesture.elapsedMs / stepMs) * stepMs : gesture.elapsedMs
  const progress = clamp(elapsed / gesture.durationMs)
  // Lineare: lo scatto viene dai passi, non da una curva morbida.
  const eased = progress
  return {
    dx: gesture.from.dx + (gesture.to.dx - gesture.from.dx) * eased,
    dy: gesture.from.dy + (gesture.to.dy - gesture.from.dy) * eased,
    rotation: gesture.from.rotation + (gesture.to.rotation - gesture.from.rotation) * eased,
    scale: gesture.from.scale + (gesture.to.scale - gesture.from.scale) * eased,
  }
}

export type CutOutFluidEnvelope = { alpha: number; filamentAlpha: number; retract: number; thickness: number }

/**
 * Stato di una colata al punto `progress` (0..1). Nasce invisibile
 * (nessun lampo sul colpo), affiora piano e si spegne; nella seconda metà
 * il capo dei filamenti sul contorno vecchio rientra verso il pezzo e i
 * filamenti si assottigliano.
 */
export function cutOutFluidEnvelope(progress: number): CutOutFluidEnvelope {
  if (!(progress < 1)) return { alpha: 0, filamentAlpha: 0, retract: 1, thickness: 0 }
  const p = clamp(progress)
  const smooth = (x: number) => {
    const k = clamp(x)
    return k * k * (3 - 2 * k)
  }
  const fade = p < FLUID_RISE ? smooth(p / FLUID_RISE) : 1 - smooth((p - FLUID_RISE) / (1 - FLUID_RISE))
  return {
    alpha: CUT_OUT_FLUID_ALPHA * fade,
    filamentAlpha: CUT_OUT_FILAMENT_ALPHA * fade,
    retract: smooth((p - FILAMENT_RETRACT_FROM) / (1 - FILAMENT_RETRACT_FROM)),
    thickness: 1 - 0.6 * p,
  }
}

/**
 * Punti del contorno di un ritaglio, uno per settore angolare attorno al
 * baricentro (il più lontano): un capo per filamento, distribuiti su tutto
 * il giro del pezzo.
 */
export function cutOutContourPoints(
  alpha: Uint8ClampedArray,
  width: number,
  height: number,
  count: number,
): { x: number; y: number }[] {
  let sumX = 0
  let sumY = 0
  let total = 0
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (alpha[y * width + x] < 128) continue
      sumX += x
      sumY += y
      total += 1
    }
  }
  if (total === 0 || count <= 0) return []
  const cx = sumX / total
  const cy = sumY / total
  const best: ({ x: number; y: number; d: number } | null)[] = new Array(count).fill(null)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const index = y * width + x
      if (alpha[index] < 128) continue
      const edge =
        x === 0 || y === 0 || x === width - 1 || y === height - 1 ||
        alpha[index - 1] < 128 || alpha[index + 1] < 128 ||
        alpha[index - width] < 128 || alpha[index + width] < 128
      if (!edge) continue
      const angle = Math.atan2(y - cy, x - cx)
      const bin = Math.min(count - 1, Math.floor(((angle + Math.PI) / (2 * Math.PI)) * count))
      const d = (x - cx) ** 2 + (y - cy) ** 2
      const current = best[bin]
      if (!current || d > current.d) best[bin] = { x: x + 0.5, y: y + 0.5, d }
    }
  }
  return best.filter((point): point is { x: number; y: number; d: number } => point !== null)
    .map(({ x, y }) => ({ x, y }))
}

export function cutOutFluidDurationMs(profile: MotionProfile, beatDurationMs: number): number {
  return clamp(PROFILE_FLUID_BEATS[profile] * beatDurationMs, FLUID_MIN_MS, FLUID_MAX_MS)
}

export function cutOutHueDegrees([r, g, b]: readonly [number, number, number]): number {
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const delta = max - min
  if (delta === 0) return 0
  let hue: number
  if (max === r) hue = ((g - b) / delta) % 6
  else if (max === g) hue = (b - r) / delta + 2
  else hue = (r - g) / delta + 4
  return (hue * 60 + 360) % 360
}

/**
 * Colore psichedelico dello slime: la tinta dominante della zona portata a
 * saturazione piena; `shift` (gradi) la fa cangiare per fascio, `light` dà
 * corpo (≈ 50) o riflesso (≈ 78).
 */
export function cutOutSlimeColor(
  color: readonly [number, number, number],
  shift: number,
  light: number,
): string {
  const hue = (((cutOutHueDegrees(color) + shift) % 360) + 360) % 360
  return `hsl(${hue.toFixed(0)}, 100%, ${light.toFixed(0)}%)`
}

export function isCutOutAudible(bands: BandEnergies, rhythm?: BrainRhythmState): boolean {
  return rhythm?.active !== false && bands.low + bands.lowMid + bands.mid + bands.high > SILENCE_ENERGY
}

// --- Preparazione e controller ---------------------------------------------

type PreparedCutOutElement = {
  shape: CutOutElementShape
  sprite: HTMLCanvasElement
  spriteX: number
  spriteY: number
  pivotX: number
  pivotY: number
  /** Sagoma del pezzo in bianco: la tinta della colata non ne esce. */
  fluidMask: HTMLCanvasElement
  /** Capi dei filamenti sul contorno, in coordinate del fotogramma. */
  contour: { x: number; y: number }[]
}

type PreparedCutOut = {
  width: number
  height: number
  plate: HTMLCanvasElement
  elements: PreparedCutOutElement[]
}

function createCanvas(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

function drawBitmapCover(
  context: CanvasRenderingContext2D,
  bitmap: ImageBitmap,
  width: number,
  height: number,
): void {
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

function buildSprite(
  data: Uint8ClampedArray,
  width: number,
  height: number,
  alpha: Uint8ClampedArray,
  white = false,
): { sprite: HTMLCanvasElement; x: number; y: number } | null {
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (alpha[y * width + x] === 0) continue
      minX = Math.min(minX, x)
      maxX = Math.max(maxX, x)
      minY = Math.min(minY, y)
      maxY = Math.max(maxY, y)
    }
  }
  if (maxX < 0) return null
  const spriteWidth = maxX - minX + 1
  const spriteHeight = maxY - minY + 1
  const sprite = createCanvas(spriteWidth, spriteHeight)
  const context = sprite.getContext('2d')
  if (!context) return null
  const image = context.createImageData(spriteWidth, spriteHeight)
  for (let y = 0; y < spriteHeight; y += 1) {
    for (let x = 0; x < spriteWidth; x += 1) {
      const source = (y + minY) * width + (x + minX)
      const target = (y * spriteWidth + x) * 4
      image.data[target] = white ? 255 : data[source * 4]
      image.data[target + 1] = white ? 255 : data[source * 4 + 1]
      image.data[target + 2] = white ? 255 : data[source * 4 + 2]
      image.data[target + 3] = alpha[source]
    }
  }
  context.putImageData(image, 0, 0)
  return { sprite, x: minX, y: minY }
}

const cutOutSourceCache = new WeakMap<Blob, Map<string, Promise<PreparedCutOut>>>()

async function prepareCutOutSource(
  raster: Blob,
  width: number,
  height: number,
  maxElements: number,
): Promise<PreparedCutOut> {
  const key = `${width}x${height}:${maxElements}`
  const byResolution = cutOutSourceCache.get(raster) ?? new Map<string, Promise<PreparedCutOut>>()
  cutOutSourceCache.set(raster, byResolution)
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
      const segmentation = segmentCutOutElements(data, width, height, maxElements)
      const cellWidth = width / segmentation.columns
      const cellHeight = height / segmentation.rows
      const holeAlpha = new Uint8ClampedArray(width * height)
      const elements: PreparedCutOutElement[] = []
      const kept: CutOutElementShape[] = []
      for (const shape of segmentation.elements) {
        const alpha = buildCutOutAlpha(data, width, height, segmentation, shape)
        const sprite = buildSprite(data, width, height, alpha)
        if (!sprite) continue
        const fluid = buildSprite(data, width, height, alpha, true)
        if (!fluid) continue
        const dilated = dilateCutOutAlpha(alpha, width, height, HOLE_DILATION_PX)
        for (let index = 0; index < holeAlpha.length; index += 1) {
          if (dilated[index] > holeAlpha[index]) holeAlpha[index] = dilated[index]
        }
        kept.push(shape)
        elements.push({
          shape,
          sprite: sprite.sprite,
          spriteX: sprite.x,
          spriteY: sprite.y,
          pivotX: shape.pivot.x * cellWidth,
          pivotY: shape.pivot.y * cellHeight,
          fluidMask: fluid.sprite,
          contour: cutOutContourPoints(alpha, width, height, NORMAL_FILAMENTS),
        })
      }
      const plateData = buildCutOutPlate(
        data,
        width,
        height,
        { ...segmentation, elements: kept },
        holeAlpha,
      )
      const plate = createCanvas(width, height)
      const plateContext = plate.getContext('2d')
      if (!plateContext) throw new Error('Canvas 2D non disponibile')
      const plateImage = plateContext.createImageData(width, height)
      plateImage.data.set(plateData)
      plateContext.putImageData(plateImage, 0, 0)
      brainPerformanceMetrics.recordArtworkPreparation(performance.now() - startedAt)
      return { width, height, plate, elements }
    } finally {
      bitmap.close()
    }
  })()
  byResolution.set(key, preparation)
  preparation.catch(() => byResolution.delete(key))
  return preparation
}

export function createBrainCutOutScene(
  pluginContext: BrainRendererPluginContext,
): BrainSceneRendererController {
  const outputCanvas = createCanvas(NORMAL_WIDTH, NORMAL_HEIGHT)
  outputCanvas.dataset.brainRenderer = 'cut-out'
  outputCanvas.dataset.cutOut = 'preparing'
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
  let bioPerception: BrainBioPerceptionState | null = null
  let preparationStarted = false
  let prepared: PreparedCutOut | null = null
  let animator: CutOutAnimatorState | null = null
  let lastUpdateAt = Number.NaN
  let lastSignature = ''
  // Colate di colore in corso (una per gesto), e la tela per tingerle.
  type CutOutFluid = {
    element: number
    from: CutOutPose
    to: CutOutPose
    elapsedMs: number
    durationMs: number
    hue: number
  }
  let fluids: CutOutFluid[] = []
  let filamentCount = NORMAL_FILAMENTS
  const tint = createCanvas(1, 1)
  const tintContext = tint.getContext('2d')
  // Diagnostica del collaudo 2026-11-10 («eventi: 0»): cosa arriva davvero.
  const inputs = {
    updates: 0,
    audible: 0,
    rhythmMissing: 0,
    rhythmInactive: 0,
    beatChanges: 0,
    lastBeatIndex: Number.NaN,
    maxBandSum: 0,
    maxTransient: 0,
    maxBeatPulse: 0,
    draws: 0,
  }
  const seed = cutOutSeedFromText(pluginContext.scene.frameId ?? 'cut-out')

  const prepare = (lowPowerMode: boolean): void => {
    if (preparationStarted || destroyed) return
    preparationStarted = true
    const lightweight = lowPowerMode || resourcePressure
    const width = lightweight ? LOW_POWER_WIDTH : NORMAL_WIDTH
    const height = lightweight ? LOW_POWER_HEIGHT : NORMAL_HEIGHT
    const maxElements = lightweight ? LOW_POWER_MAX_ELEMENTS : NORMAL_MAX_ELEMENTS
    outputCanvas.width = width
    outputCanvas.height = height
    context = outputCanvas.getContext('2d', { alpha: false })
    void prepareCutOutSource(pluginContext.raster, width, height, maxElements)
      .then((result) => {
        if (destroyed) return
        if (result.elements.length === 0) {
          // Nessun elemento ritagliabile: senza parti mobili non c'è
          // animazione, la rete di sicurezza dell'host sceglie un sostituto.
          failed = true
          outputCanvas.dataset.cutOut = 'failed'
          brainWarn('render', 'Cut-Out senza elementi ritagliabili', {
            frameId: pluginContext.scene.frameId,
          })
          return
        }
        prepared = result
        animator = createCutOutAnimatorState(seed, result.elements.length)
        tint.width = Math.max(1, ...result.elements.map((element) => element.fluidMask.width))
        tint.height = Math.max(1, ...result.elements.map((element) => element.fluidMask.height))
        outputCanvas.dataset.cutOut = 'ready'
        outputCanvas.dataset.cutOutElements = result.elements
          .map((element) => `${element.shape.band}:${element.shape.joint}`)
          .join(',')
        brainLog('render', 'Cut-Out preparato', {
          frameId: pluginContext.scene.frameId,
          elementi: result.elements.length,
          giunti: result.elements.map((element) => `${element.shape.band}:${element.shape.joint}`),
          risoluzione: `${width}x${height}`,
        })
      })
      .catch((error) => {
        if (destroyed) return
        failed = true
        outputCanvas.dataset.cutOut = 'failed'
        brainWarn('render', 'Cut-Out non preparato', { frameId: pluginContext.scene.frameId, error })
      })
  }

  const placeElement = (element: PreparedCutOutElement, pose: CutOutPose, width: number): void => {
    context?.setTransform(1, 0, 0, 1, 0, 0)
    context?.translate(element.pivotX + pose.dx * width, element.pivotY + pose.dy * width)
    if (pose.rotation !== 0) context?.rotate(pose.rotation)
    if (pose.scale !== 1) context?.scale(pose.scale, pose.scale)
    context?.translate(-element.pivotX, -element.pivotY)
  }

  const posePoint = (
    element: PreparedCutOutElement,
    pose: CutOutPose,
    x: number,
    y: number,
    width: number,
  ): [number, number] => {
    const cos = Math.cos(pose.rotation) * pose.scale
    const sin = Math.sin(pose.rotation) * pose.scale
    const lx = x - element.pivotX
    const ly = y - element.pivotY
    return [
      element.pivotX + pose.dx * width + lx * cos - ly * sin,
      element.pivotY + pose.dy * width + lx * sin + ly * cos,
    ]
  }

  // La colata sta sotto i ritagli: la tinta riempie solo la sagoma del pezzo
  // sul contorno vecchio; i filamenti la collegano al pezzo spostato, che ne
  // copre i capi come se ne uscissero.
  const drawFluids = (width: number): void => {
    if (!prepared || !context || !tintContext || fluids.length === 0) return
    context.lineCap = 'round'
    for (const fluid of fluids) {
      const element = prepared.elements[fluid.element]
      if (!element) continue
      const progress = fluid.elapsedMs / fluid.durationMs
      const envelope = cutOutFluidEnvelope(progress)
      if (envelope.alpha <= 0.005) continue
      const maskWidth = element.fluidMask.width
      const maskHeight = element.fluidMask.height
      const dominant = element.shape.color
      // Tinta dentro la sagoma, sul contorno vecchio: si ritira con la colla.
      tintContext.globalCompositeOperation = 'copy'
      tintContext.fillStyle = cutOutSlimeColor(dominant, 0, 52)
      tintContext.fillRect(0, 0, maskWidth, maskHeight)
      tintContext.globalCompositeOperation = 'destination-in'
      tintContext.drawImage(element.fluidMask, 0, 0)
      placeElement(element, fluid.from, width)
      context.globalAlpha = envelope.alpha * 0.6 * (1 - envelope.retract)
      context.drawImage(tint, 0, 0, maskWidth, maskHeight, element.spriteX, element.spriteY, maskWidth, maskHeight)
      context.setTransform(1, 0, 0, 1, 0, 0)
      // Filamenti: dal punto del contorno vecchio allo stesso punto del pezzo
      // spostato, con un incurvamento proprio per ciascuno (colla tirata) e
      // capi sfrangiati. Un tratto per fascio di tinta.
      const points = element.contour
      const step = Math.max(1, Math.round(points.length / filamentCount))
      const seed = Math.round(fluid.hue * 1_000) + fluid.element * 7_919
      for (let bundle = 0; bundle < FILAMENT_BUNDLES; bundle += 1) {
        const path = new Path2D()
        const drops: number[] = []
        let drawn = false
        for (let i = bundle * step; i < points.length; i += step * FILAMENT_BUNDLES) {
          const fray = (salt: number) => (cutOutHashUnit(seed, i, salt) - 0.5) * 2 * FILAMENT_FRAY_PX
          const [ax, ay] = posePoint(element, fluid.from, points[i].x + fray(21), points[i].y + fray(22), width)
          const [bx, by] = posePoint(element, fluid.to, points[i].x + fray(23), points[i].y + fray(24), width)
          const sx = ax + (bx - ax) * envelope.retract
          const sy = ay + (by - ay) * envelope.retract
          const dx = bx - sx
          const dy = by - sy
          if (Math.hypot(dx, dy) < 0.4) continue
          const sag = (cutOutHashUnit(seed, i, 11) - 0.5) * 0.9
          path.moveTo(sx, sy)
          path.quadraticCurveTo((sx + bx) / 2 - dy * sag, (sy + by) / 2 + dx * sag, bx, by)
          drops.push(sx, sy)
          drawn = true
        }
        if (!drawn) continue
        const shift = ((bundle / (FILAMENT_BUNDLES - 1)) - 0.5) * 2 * SLIME_HUE_SPREAD + 20 * progress
        const lineWidth = FILAMENT_WIDTH * envelope.thickness * (0.7 + 0.6 * cutOutHashUnit(seed, bundle, 13))
        const body = cutOutSlimeColor(dominant, shift, 50)
        // Corpo pieno dello slime.
        context.globalAlpha = envelope.filamentAlpha
        context.strokeStyle = body
        context.lineWidth = lineWidth
        context.stroke(path)
        // Goccia sul capo vecchio: la colla che si stacca dal contorno.
        context.fillStyle = body
        context.beginPath()
        for (let d = 0; d < drops.length; d += 2) {
          context.moveTo(drops[d] + lineWidth * 0.9, drops[d + 1])
          context.arc(drops[d], drops[d + 1], lineWidth * 0.9, 0, Math.PI * 2)
        }
        context.fill()
        // Riflesso lucido al centro del filo.
        context.globalAlpha = envelope.filamentAlpha * 0.7
        context.strokeStyle = cutOutSlimeColor(dominant, shift, 78)
        context.lineWidth = lineWidth * 0.35
        context.stroke(path)
      }
    }
    context.globalAlpha = 1
    context.setTransform(1, 0, 0, 1, 0, 0)
  }

  const draw = (stepMs: number): void => {
    if (!prepared || !animator || !context) return
    const { width } = prepared
    context.setTransform(1, 0, 0, 1, 0, 0)
    context.globalAlpha = 1
    context.globalCompositeOperation = 'source-over'
    context.drawImage(prepared.plate, 0, 0)
    drawFluids(width)
    prepared.elements.forEach((element, index) => {
      placeElement(element, sampleCutOutPose(animator as CutOutAnimatorState, index, stepMs), width)
      context?.drawImage(element.sprite, element.spriteX, element.spriteY)
    })
    context.setTransform(1, 0, 0, 1, 0, 0)
  }

  return {
    element: outputCanvas,
    isReady: () => prepared !== null,
    hasFailed: () => failed,
    setOpacity(opacity) {
      outputCanvas.style.opacity = String(clamp(opacity))
    },
    getMorphShapes: () => [],
    setMorphPattern(pattern) {
      outputCanvas.dataset.brainMorphPattern = pattern
    },
    setResourcePressure(active) {
      resourcePressure = active
      outputCanvas.dataset.brainResourcePressure = active ? 'true' : 'false'
    },
    setPerception(state) {
      bioPerception = state
      outputCanvas.dataset.brainBioRegime = state.regime
    },
    setTransition() {
      // La transizione fra immagini è il crossfade esterno dell'host.
    },
    update(bands, settings: AppSettings, time, rhythm) {
      if (destroyed || failed || !context) return
      prepare(settings.lowPowerMode)
      if (!prepared || !animator) return
      const elapsed = Number.isFinite(lastUpdateAt) ? clamp(time - lastUpdateAt, 0, 250) : 0
      lastUpdateAt = time
      inputs.updates += 1
      const bandSum = bands.low + bands.lowMid + bands.mid + bands.high
      inputs.maxBandSum = Math.max(inputs.maxBandSum, bandSum)
      if (!rhythm) inputs.rhythmMissing += 1
      else {
        if (rhythm.active === false) inputs.rhythmInactive += 1
        if (Number.isFinite(inputs.lastBeatIndex) && rhythm.beatIndex !== inputs.lastBeatIndex) {
          inputs.beatChanges += 1
        }
        inputs.lastBeatIndex = rhythm.beatIndex
        inputs.maxBeatPulse = Math.max(inputs.maxBeatPulse, rhythm.beatPulse)
        inputs.maxTransient = Math.max(
          inputs.maxTransient,
          rhythm.bandTransients.lowMid,
          rhythm.bandTransients.mid,
          rhythm.bandTransients.high,
        )
      }
      if (isCutOutAudible(bands, rhythm)) inputs.audible += 1
      // Eventi raccolti a ogni chiamata, prima di qualunque pacing.
      const events = detectCutOutEvents(animator, rhythm)
      const gesturesBefore = animator.gestureCount
      advanceCutOutAnimator(animator, prepared.elements.map((element) => element.shape), events, elapsed, {
        audible: isCutOutAudible(bands, rhythm),
        // Non legato a `resourcePressure`: durante la generazione resta vero
        // quasi sempre (collaudo 2026-11-10) e bloccava ogni gesto. Il costo
        // di un gesto sono ≤ 5 drawImage a 12 fps.
        allowNewGesture: true,
        profile: settings.motionProfile,
        beatDurationMs: rhythm?.beatDurationMs ?? 500,
        amplitudeScale:
          Math.max(CUT_OUT_REGIME_AMPLITUDE_FLOOR, brainBioLocalMotionScale(bioPerception?.regime)) *
          (settings.softMode ? 0.72 : 1),
        maxConcurrent: settings.lowPowerMode
          ? LOW_POWER_MAX_CONCURRENT_GESTURES
          : NORMAL_MAX_CONCURRENT_GESTURES,
      })
      // Ogni nuovo gesto apre una colata dal contorno vecchio al nuovo. Le
      // colate già partite finiscono di dissolversi anche se la musica tace.
      fluids = fluids.filter((fluid) => {
        fluid.elapsedMs += elapsed
        return fluid.elapsedMs < fluid.durationMs
      })
      const added = animator.gestureCount - gesturesBefore
      if (added > 0) {
        for (const gesture of animator.gestures.slice(-added)) {
          const shape = prepared.elements[gesture.element]?.shape
          if (!shape) continue
          fluids.push({
            element: gesture.element,
            from: { ...gesture.from },
            to: { ...gesture.to },
            elapsedMs: 0,
            durationMs: cutOutFluidDurationMs(settings.motionProfile, rhythm?.beatDurationMs ?? 500),
            hue: cutOutHueDegrees(shape.color),
          })
        }
        const maxFluids = settings.lowPowerMode ? LOW_POWER_MAX_FLUIDS : NORMAL_MAX_FLUIDS
        if (fluids.length > maxFluids) fluids = fluids.slice(-maxFluids)
      }
      filamentCount = settings.lowPowerMode ? LOW_POWER_FILAMENTS : NORMAL_FILAMENTS
      const stepMs = settings.lowPowerMode ? LOW_POWER_STEP_MS : NORMAL_STEP_MS
      const fluidFrameMs = settings.lowPowerMode ? LOW_POWER_FLUID_FRAME_MS : NORMAL_FLUID_FRAME_MS
      const gestures = animator.gestures
      const signature = (gestures.length > 0
        ? gestures.map((gesture) => `${gesture.element}:${Math.floor(gesture.elapsedMs / stepMs)}`).join('|')
        : `rest:${animator.gestureCount}`) +
        (fluids.length > 0
          ? `~${fluids.map((fluid) => Math.floor(fluid.elapsedMs / fluidFrameMs)).join(',')}`
          : '')
      // Immobilità come componente attiva: se la posa non è cambiata non si
      // ridisegna nulla e il frame precedente resta sullo schermo.
      if (signature === lastSignature) return
      lastSignature = signature
      const renderStartedAt = performance.now()
      draw(stepMs)
      inputs.draws += 1
      outputCanvas.dataset.cutOutGesture = gestures.length > 0
        ? gestures.map((gesture) => gesture.element).join(',')
        : 'still'
      brainPerformanceMetrics.recordCanvasFrame(time, resourcePressure, performance.now() - renderStartedAt)
    },
    destroy() {
      if (animator) {
        brainLog('render', 'Cut-Out concluso', {
          frameId: pluginContext.scene.frameId,
          eventi: animator.eventCounter,
          gesti: animator.gestureCount,
          regime: bioPerception?.regime ?? null,
          chiamate: inputs.updates,
          udibili: inputs.audible,
          senzaRitmo: inputs.rhythmMissing,
          ritmoInattivo: inputs.rhythmInactive,
          cambiBeat: inputs.beatChanges,
          maxBande: Number(inputs.maxBandSum.toFixed(3)),
          maxTransiente: Number(inputs.maxTransient.toFixed(3)),
          maxBeatPulse: Number(inputs.maxBeatPulse.toFixed(3)),
          disegni: inputs.draws,
        })
      }
      destroyed = true
      prepared = null
      animator = null
      fluids = []
      tint.width = 1
      tint.height = 1
      outputCanvas.width = 1
      outputCanvas.height = 1
      outputCanvas.remove()
    },
  }
}
