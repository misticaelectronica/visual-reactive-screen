// STORY CONSTELLATION — nodi con animazione precostituita (PIANO-065).
//
// Disposizione del Capo Supremo 2026-11-11: «ogni tanto durante la
// navigazione e quando c'è tanto da aspettare entri in un nodo e animi a caso
// uno dei 3 SVG di `config/animated-svg/`. Non devi entrare spesso nei nodi
// con l'animazione precostituita ma ci devi entrare almeno 3 volte su 5
// navigazioni; quando entri stai dai 3 ai 9 secondi. Devi animare l'SVG a
// ritmo di musica e i colori a ritmo di musica applicando i filtri di filter
// psiche e i glitch Max Headroom.»
//
// Cosa vive qui:
// - la regola «3 navigazioni su 5» (`planSvgVisit`);
// - l'orologio dell'animazione SMIL dell'SVG, fermo e riavviato a mano:
//   avanza solo con il suono, a spinte sul `kickEnvelope` (stessa curva di
//   ANIMATRONIX: 45% fra i colpi, fino a 205% sul colpo); in silenzio
//   l'immagine resta ferma (Check Silenzio);
// - i filtri di Filter Psiche: la variante cromatica (`variantPixel` di
//   `brainFilterPsicheCanvas.ts`) riscritta come filtro SVG, perché l'SVG è
//   vivo e non si può ricalcolare pixel per pixel a ogni frame; le dinamiche
//   di colore a ritmo sono le funzioni esportate di Filter Psiche, usate così
//   come sono (richiesta esplicita del Capo Supremo);
// - il glitch Max Headroom: bande dell'immagine strappate di lato a scatti
//   (12 fps, 8 in low power) con frangia ciano/magenta, scanline e strisce al
//   neon, solo su un beat forte di inizio battuta o su un fermo reale dei
//   frame. Stessa grammatica del Varco (`brainRendererHost.ts`), duplicata:
//   lì vive nella chiusura dell'host e lavora su un canvas fotografato, qui
//   l'SVG è vivo e le bande sono `<use>` ritagliati dello stesso contenuto.

import type { AppSettings, BandEnergies } from '@shared/types'
import type { BrainBioRegime } from './brainBioPerception'
import { BrainCanvasMotionSmoother } from './brainCanvasMotionSmoother'
import {
  calculateFilterPsicheColorDynamics,
  calculateFilterPsicheMotion,
  type FilterPsicheVariant,
} from './brainFilterPsicheCanvas'
import type { BrainRhythmState } from './brainRhythm'

type Vec3 = [number, number, number]

// --- Regola «almeno 3 navigazioni su 5» -----------------------------------
// Blocchi di 5 navigazioni, 3 con l'animazione in ciascuno: «almeno 3 su 5»
// e insieme «non spesso». Dentro il blocco l'animazione aspetta una
// navigazione in cui c'è da aspettare; se le navigazioni rimaste bastano
// appena, diventa obbligatoria.
export const SVG_VISIT_BLOCK = 5
export const SVG_VISITS_PER_BLOCK = 3

export type SvgVisitPlan = 'mandatory' | 'if-waiting' | 'none'

export function planSvgVisit(history: readonly boolean[]): SvgVisitPlan {
  const indexInBlock = history.length % SVG_VISIT_BLOCK
  let visits = 0
  for (let i = history.length - indexInBlock; i < history.length; i++) {
    if (history[i]) visits += 1
  }
  const needed = SVG_VISITS_PER_BLOCK - visits
  if (needed <= 0) return 'none'
  const remaining = SVG_VISIT_BLOCK - indexInBlock
  return needed >= remaining ? 'mandatory' : 'if-waiting'
}

// Permanenza nel nodo: dai 3 ai 9 secondi, a caso.
export const SVG_DWELL_MIN_MS = 3_000
export const SVG_DWELL_MAX_MS = 9_000

export function pickSvgDwellMs(random: () => number = Math.random): number {
  return SVG_DWELL_MIN_MS + Math.max(0, Math.min(1, random())) * (SVG_DWELL_MAX_MS - SVG_DWELL_MIN_MS)
}

// Senza entrare da nessuna parte per 20–35 s (a caso) si entra in un nodo
// animato (disp. Capo Supremo 2026-11-11), anche oltre la regola «3 su 5».
export const SVG_IDLE_MIN_MS = 20_000
export const SVG_IDLE_MAX_MS = 35_000

export function pickSvgIdleMs(random: () => number = Math.random): number {
  return SVG_IDLE_MIN_MS + Math.max(0, Math.min(1, random())) * (SVG_IDLE_MAX_MS - SVG_IDLE_MIN_MS)
}

// Uscita dal nodo: la dissolvenza finale è dentro la permanenza, così il
// tempo nel nodo (dall'arrivo alla fine della dissolvenza) resta fra 3 e 9 s.
// L'uscita parte sul primo beat della finestra di `SVG_EXIT_BEAT_WINDOW_MS`
// che precede la scadenza, o alla scadenza.
export const SVG_FADE_OUT_MS = 500
export const SVG_EXIT_BEAT_WINDOW_MS = 700

export function svgExitDue(elapsedMs: number, dwellMs: number, onBeat: boolean): boolean {
  const deadline = Math.max(SVG_DWELL_MIN_MS, Math.min(SVG_DWELL_MAX_MS, dwellMs)) - SVG_FADE_OUT_MS
  if (elapsedMs >= deadline) return true
  const windowStart = Math.max(SVG_DWELL_MIN_MS - SVG_FADE_OUT_MS, deadline - SVG_EXIT_BEAT_WINDOW_MS)
  return onBeat && elapsedMs >= windowStart
}

// Uno dei file a caso, mai lo stesso due volte di fila se ce n'è un altro.
export function pickAnimatedSvg(
  names: readonly string[],
  previous: string | null,
  random: () => number = Math.random,
): string | null {
  if (names.length === 0) return null
  const pool = names.length > 1 && previous ? names.filter((name) => name !== previous) : [...names]
  return pool[Math.min(pool.length - 1, Math.floor(Math.max(0, random()) * pool.length))]
}

// --- Orologio dell'animazione a ritmo --------------------------------------
// Stessa curva di ANIMATRONIX (2026-11-10): 45% fra i colpi, fino a 205% sul
// colpo, energia ±25%. In silenzio zero: l'animazione non finge reattività.
export function svgClockRate(active: boolean, kick: number, energy: number): number {
  if (!active) return 0
  const k = clamp01(kick)
  const e = clamp01(energy * 2.2)
  return (0.45 + 1.6 * k) * (0.75 + 0.5 * e)
}

// Istante del loop da cui parte la visita: molti SVG cominciano da una
// dissolvenza (fotogramma 0 quasi nero) e in silenzio l'animazione resta
// ferma, quindi si entra in un momento a caso del loop di 10 s.
export const SVG_START_MIN_S = 2
export const SVG_START_MAX_S = 8

export function pickSvgStartSeconds(random: () => number = Math.random): number {
  return SVG_START_MIN_S + Math.max(0, Math.min(1, random())) * (SVG_START_MAX_S - SVG_START_MIN_S)
}

const ANIMATION_TAGS = ['animate', 'animateTransform', 'animateMotion', 'set']
const CLOCK_VALUE = /^\s*(-?\d*\.?\d+)\s*(ms|s|min|h)?\s*$/
const CLOCK_UNIT: Record<string, number> = { ms: 0.001, s: 1, min: 60, h: 3600 }

/**
 * Sposta indietro di `seconds` gli inizi SMIL a orologio (`begin` assente o
 * numerico; gli inizi a evento restano). Un SVG così, disegnato come
 * immagine al tempo 0, mostra lo stesso fotogramma dell'SVG vivo dopo
 * `setCurrentTime(seconds)`: serve alla soglia d'ingresso.
 */
export function shiftAnimationBegins(root: Element, seconds: number): void {
  for (const tag of ANIMATION_TAGS) {
    for (const element of Array.from(root.getElementsByTagName(tag))) {
      const begin = element.getAttribute('begin')
      if (begin === null || begin.trim() === '') {
        element.setAttribute('begin', `${(-seconds).toFixed(3)}s`)
        continue
      }
      const shifted = begin.split(';').map((part) => {
        const match = CLOCK_VALUE.exec(part)
        if (!match) return part
        const value = Number.parseFloat(match[1]) * CLOCK_UNIT[match[2] ?? 's']
        return `${(value - seconds).toFixed(3)}s`
      })
      element.setAttribute('begin', shifted.join(';'))
    }
  }
}

// --- Glitch Max Headroom a ritmo -------------------------------------------
export const HEADROOM_MIN_KICK = 0.3
export const HEADROOM_PEAK_KICK = 0.85
export const HEADROOM_MIN_BEAT_GAP = 2

/**
 * Un beat accende il glitch se è forte e cade a inizio battuta (ogni 4 beat,
 * ogni 8 in `ambient`), oppure se è un picco; mai due beat di fila: non un
 * visualizer che scatta a ogni colpo.
 */
export function shouldBurstHeadroom(
  beatIndex: number,
  kick: number,
  lastBurstBeat: number | null,
  motionProfile: string | undefined,
): boolean {
  if (kick < HEADROOM_MIN_KICK) return false
  if (lastBurstBeat !== null && beatIndex - lastBurstBeat < HEADROOM_MIN_BEAT_GAP) return false
  const bar = motionProfile === 'ambient' ? 8 : 4
  return beatIndex % bar === 0 || kick >= HEADROOM_PEAK_KICK
}

const HEADROOM_HOLD_MS = 450
const HEADROOM_DECAY_MS = 350

export function headroomEnvelope(elapsedMs: number): number {
  if (elapsedMs < 0) return 0
  if (elapsedMs < HEADROOM_HOLD_MS) return 1
  return Math.max(0, 1 - (elapsedMs - HEADROOM_HOLD_MS) / HEADROOM_DECAY_MS)
}

// --- Filtri di Filter Psiche come filtro SVG --------------------------------

// Palette della visita: costruita dalla tinta del nodo, così l'animazione
// prende l'identità del nodo in cui si entra. Dal buio alla luce, tinte
// distanti fra loro come nelle palette delle storie.
export function psichePaletteFromHue(hue: number): string[] {
  const steps: [number, number, number][] = [
    [0, 0.62, 0.12],
    [0.5, 0.7, 0.32],
    [0.17, 0.78, 0.46],
    [0.67, 0.72, 0.6],
    [0.33, 0.85, 0.74],
  ]
  return steps.map(([offset, s, l]) => rgbToHex(hslToRgb(wrap01(hue + offset), s, l)))
}

function mixColor(a: Vec3, b: Vec3, t: number): Vec3 {
  const k = clamp01(t)
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
}

const TABLE_SAMPLES = 17

function tableOf(fn: (x: number) => Vec3): [string, string, string] {
  const channels: [number[], number[], number[]] = [[], [], []]
  for (let i = 0; i < TABLE_SAMPLES; i++) {
    const value = fn(i / (TABLE_SAMPLES - 1))
    for (let c = 0; c < 3; c++) channels[c].push(clamp01(value[c]))
  }
  return channels.map((values) => values.map((v) => v.toFixed(4)).join(' ')) as [string, string, string]
}

function transfer(tables: [string, string, string], input: string, result: string): string {
  return (
    `<feComponentTransfer in="${input}" result="${result}">` +
    `<feFuncR type="table" tableValues="${tables[0]}"/>` +
    `<feFuncG type="table" tableValues="${tables[1]}"/>` +
    `<feFuncB type="table" tableValues="${tables[2]}"/>` +
    '</feComponentTransfer>'
  )
}

const GRAY_MATRIX =
  '0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0.2126 0.7152 0.0722 0 0  0 0 0 1 0'

function hexToUnit(hex: string): Vec3 {
  const value = hex.replace('#', '').padEnd(6, '0').slice(0, 6)
  return [0, 2, 4].map((i) => (Number.parseInt(value.slice(i, i + 2), 16) || 0) / 255) as Vec3
}

/**
 * Le primitive del filtro (dentro `<filter>`) che riproducono la variante
 * di Filter Psiche sull'SVG vivo. Le formule sono quelle di `variantPixel`,
 * portate su valori 0..1: matrici dove la variante è lineare, tabelle sulla
 * luminanza dove non lo è (duotone, ramp termica), tabelle per canale per la
 * solarizzazione.
 */
export function psicheFilterPrimitives(variant: FilterPsicheVariant, palette: readonly string[]): string {
  const c = palette.map(hexToUnit)
  const n = (v: number) => v.toFixed(4)
  if (variant === 'inverted-pulse') {
    return (
      '<feColorMatrix type="matrix" values="' +
      `-0.82 0 0 0 ${n(1 + c[2][0] * 0.22)}  0 -0.82 0 0 ${n(1 + c[3][1] * 0.22)}  ` +
      `0 0 -0.82 0 ${n(1 + c[4][2] * 0.22)}  0 0 0 1 0"/>`
    )
  }
  if (variant === 'chromatic-negative') {
    return (
      '<feColorMatrix type="matrix" values="' +
      `0 -0.84 0 0 ${n(1 + c[4][0] * 0.18)}  0 0 0.72 0 ${n(c[2][1] * 0.42)}  ` +
      `-0.78 0 0 0 ${n(1 + c[3][2] * 0.24)}  0 0 0 1 0"/>`
    )
  }
  if (variant === 'acid-duotone') {
    const tables = tableOf((light) => {
      const shadow = mixColor(c[0], c[2], light * 1.7)
      return mixColor(shadow, c[4], (light - 0.42) * 1.72)
    })
    return `<feColorMatrix type="matrix" values="${GRAY_MATRIX}" result="gray"/>${transfer(tables, 'gray', 'tone')}`
  }
  if (variant === 'solarized-echo') {
    // La mescola con c[3]/c[1] dipende dalla luminanza del pixel; per canale
    // si usa il valore del canale stesso (approssimazione della soglia 0,52).
    const solarize = (x: number) => (x < 0.5 ? 1 - x * 1.42 : (x - 0.5) * 1.72)
    const tables = tableOf((x) => {
      const target = x > 0.52 ? c[3] : c[1]
      return [0, 1, 2].map((k) => solarize(x) * 0.7 + target[k] * 0.3) as Vec3
    })
    return transfer(tables, 'SourceGraphic', 'solar')
  }
  // thermal-dream: rampa della palette sulla luminanza, 18% di canali
  // ruotati (b, r, g).
  const tables = tableOf((light) =>
    light < 0.34
      ? mixColor(c[0], c[1], light / 0.34)
      : light < 0.68
        ? mixColor(c[1], c[3], (light - 0.34) / 0.34)
        : mixColor(c[3], c[4], (light - 0.68) / 0.32),
  )
  return (
    `<feColorMatrix in="SourceGraphic" type="matrix" values="${GRAY_MATRIX}" result="gray"/>` +
    transfer(tables, 'gray', 'ramp') +
    '<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 1 0 0  1 0 0 0 0  0 1 0 0 0  0 0 0 1 0" result="swap"/>' +
    '<feComposite in="ramp" in2="swap" operator="arithmetic" k1="0" k2="0.82" k3="0.18" k4="0"/>'
  )
}

// --- Preparazione del markup -----------------------------------------------

const SVG_NS = 'http://www.w3.org/2000/svg'
const XLINK_NS = 'http://www.w3.org/1999/xlink'
const CONTENT_ID = 'mrs-node-content'
const FILTER_ID = 'mrs-node-psiche'
const KEEP_AT_ROOT = new Set(['defs', 'title', 'desc', 'metadata', 'style', 'animate', 'animateTransform', 'animateMotion', 'set'])

export const HEADROOM_BANDS = 4
export const HEADROOM_BANDS_LOW_POWER = 2

export type PreparedSvgMarkup = {
  svg: SVGSVGElement
  viewBox: [number, number, number, number]
}

/**
 * Prepara l'SVG: tutto il contenuto in un gruppo con il filtro della
 * variante, più le bande del glitch (`<use>` dello stesso gruppo, ognuna con
 * il proprio ritaglio) nascoste finché non servono.
 */
export function prepareAnimatedSvgMarkup(
  text: string,
  variant: FilterPsicheVariant,
  palette: readonly string[],
  bands: number,
): PreparedSvgMarkup | null {
  const parsed = new DOMParser().parseFromString(text, 'image/svg+xml')
  const svg = parsed.documentElement as unknown as SVGSVGElement
  if (!svg || svg.nodeName.toLowerCase() !== 'svg' || parsed.getElementsByTagName('parsererror').length > 0) {
    return null
  }
  let viewBox = (svg.getAttribute('viewBox') ?? '').trim().split(/[\s,]+/).map(Number)
  if (viewBox.length !== 4 || viewBox.some((v) => !Number.isFinite(v)) || viewBox[2] <= 0 || viewBox[3] <= 0) {
    const width = Number.parseFloat(svg.getAttribute('width') ?? '')
    const height = Number.parseFloat(svg.getAttribute('height') ?? '')
    if (!(width > 0 && height > 0)) return null
    viewBox = [0, 0, width, height]
    svg.setAttribute('viewBox', viewBox.join(' '))
  }
  const [vx, vy, vw, vh] = viewBox
  svg.setAttribute('preserveAspectRatio', 'xMidYMid meet')
  svg.setAttribute('width', String(vw))
  svg.setAttribute('height', String(vh))

  const doc = svg.ownerDocument
  let defs = Array.from(svg.children).find((child) => child.nodeName === 'defs') ?? null
  if (!defs) {
    defs = doc.createElementNS(SVG_NS, 'defs')
    svg.insertBefore(defs, svg.firstChild)
  }

  const content = doc.createElementNS(SVG_NS, 'g')
  content.setAttribute('id', CONTENT_ID)
  content.setAttribute('filter', `url(#${FILTER_ID})`)
  for (const child of Array.from(svg.childNodes)) {
    if (child.nodeType === 1 && KEEP_AT_ROOT.has((child as Element).localName)) continue
    content.appendChild(child)
  }
  svg.appendChild(content)

  const filter = new DOMParser().parseFromString(
    `<svg xmlns="${SVG_NS}"><filter id="${FILTER_ID}" color-interpolation-filters="sRGB" ` +
      `filterUnits="userSpaceOnUse" x="${vx}" y="${vy}" width="${vw}" height="${vh}">` +
      `${psicheFilterPrimitives(variant, palette)}</filter></svg>`,
    'image/svg+xml',
  ).documentElement.firstElementChild
  if (filter) defs.appendChild(doc.importNode(filter, true))

  const tears = doc.createElementNS(SVG_NS, 'g')
  tears.setAttribute('data-mrs-headroom', 'true')
  tears.setAttribute('display', 'none')
  for (let i = 0; i < bands; i++) {
    const clip = doc.createElementNS(SVG_NS, 'clipPath')
    clip.setAttribute('id', `mrs-node-band-${i}`)
    const rect = doc.createElementNS(SVG_NS, 'rect')
    // Le bande attraversano tutto il quadro in larghezza anche spostate.
    rect.setAttribute('x', String(vx - vw * 2))
    rect.setAttribute('width', String(vw * 5))
    rect.setAttribute('y', String(vy))
    rect.setAttribute('height', '0')
    clip.appendChild(rect)
    defs.appendChild(clip)
    const band = doc.createElementNS(SVG_NS, 'g')
    band.setAttribute('clip-path', `url(#mrs-node-band-${i})`)
    const use = doc.createElementNS(SVG_NS, 'use')
    use.setAttribute('href', `#${CONTENT_ID}`)
    use.setAttributeNS(XLINK_NS, 'xlink:href', `#${CONTENT_ID}`)
    band.appendChild(use)
    for (const tint of ['rgb(0,255,255)', 'rgb(255,0,255)']) {
      const fringe = doc.createElementNS(SVG_NS, 'rect')
      fringe.setAttribute('fill', tint)
      fringe.setAttribute('opacity', '0.85')
      fringe.setAttribute('style', 'mix-blend-mode:screen')
      fringe.setAttribute('y', String(vy - vh))
      fringe.setAttribute('height', String(vh * 3))
      fringe.setAttribute('width', String(Math.max(2, vw * 0.01)))
      band.appendChild(fringe)
    }
    tears.appendChild(band)
  }
  svg.appendChild(tears)
  return { svg, viewBox: [vx, vy, vw, vh] }
}

// --- Nodo vivo --------------------------------------------------------------

export type ConstellationSvgRaster = {
  bitmap: ImageBitmap
  color: Vec3
}

export type SvgNodeInput = {
  rhythm: BrainRhythmState | null
  bands: BandEnergies
  movingAverages?: BandEnergies
  settings: AppSettings | null
  energy: number
  regime: BrainBioRegime
  lowPowerMode: boolean
  // Fermo reale dei frame: il glitch lo maschera, come nella rete.
  stalled: boolean
}

export type ConstellationSvgNode = {
  name: string
  variant: FilterPsicheVariant
  // Primo fotogramma, già filtrato: materia della soglia d'ingresso.
  // Passa al chiamante con `takeRaster`.
  takeRaster(): ConstellationSvgRaster | null
  setOpacity(opacity: number): void
  update(dtMs: number, now: number, input: SvgNodeInput): void
  destroy(): void
}

const SILENT_BANDS: BandEnergies = { low: 0, lowMid: 0, mid: 0, high: 0 }
// Disp. Capo Supremo 2026-11-11: «le animate sempre a sfondo scuro e non a
// piena opacità». Fondo quasi nero fisso (quello della rete) e SVG al 75%.
export const SVG_NODE_BACKGROUND = '#050304'
export const SVG_NODE_OPACITY = 0.75
// Solo le varianti di Filter Psiche che lasciano scuro il buio: le altre
// (inverted-pulse, chromatic-negative, solarized-echo) schiariscono i fondi
// scuri. Il lampo d'inversione sul beat resta, contenuto.
export const SVG_NODE_VARIANTS: readonly FilterPsicheVariant[] = ['acid-duotone', 'thermal-dream']
const SVG_NODE_MAX_INVERT = 0.12
const SNAPSHOT_MAX_WIDTH = 960
const HEADROOM_STEP_MS = 1_000 / 12
const HEADROOM_STEP_MS_LOW_POWER = 1_000 / 8
const HEADROOM_MAX_SHIFT = 0.22
const HEADROOM_BAND_HEIGHT = [0.04, 0.14] as const
const SCANLINES =
  'repeating-linear-gradient(0deg, rgba(0,0,0,0.7) 0 2px, rgba(0,0,0,0) 2px 4px)'
const NEON_LINES =
  'repeating-linear-gradient(90deg, rgba(255,255,255,0.38) 0 2px, rgba(0,0,0,0) 2px 9px)'

let previousVariant: FilterPsicheVariant | null = null

export function pickNodeVariant(
  previous: FilterPsicheVariant | null,
  random: () => number = Math.random,
): FilterPsicheVariant {
  const pool = SVG_NODE_VARIANTS.filter((variant) => variant !== previous)
  const choices = pool.length > 0 ? pool : SVG_NODE_VARIANTS
  return choices[Math.min(choices.length - 1, Math.floor(Math.max(0, random()) * choices.length))]
}

async function rasterizeSvg(
  markup: string,
  aspect: number,
): Promise<{ raster: ConstellationSvgRaster } | null> {
  const url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml' }))
  try {
    const image = new Image()
    image.decoding = 'async'
    image.src = url
    await image.decode()
    const sample = document.createElement('canvas')
    sample.width = 16
    sample.height = 16
    const sampleContext = sample.getContext('2d', { willReadFrequently: true })
    if (!sampleContext) return null
    sampleContext.drawImage(image, 0, 0, 16, 16)
    const data = sampleContext.getImageData(0, 0, 16, 16).data
    let r = 0
    let g = 0
    let b = 0
    for (let i = 0; i < data.length; i += 4) {
      r += data[i]
      g += data[i + 1]
      b += data[i + 2]
    }
    const count = (data.length / 4) * 255
    // Colore del campo: quello dell'SVG come appare, al 75% sul fondo scuro.
    const color: Vec3 = [r / count, g / count, b / count].map(
      (v, i) => v * SVG_NODE_OPACITY + hexToUnit(SVG_NODE_BACKGROUND)[i] * (1 - SVG_NODE_OPACITY),
    ) as Vec3

    const width = SNAPSHOT_MAX_WIDTH
    const height = Math.max(1, Math.round(width / Math.max(0.2, aspect)))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const context = canvas.getContext('2d')
    if (!context) return null
    context.fillStyle = SVG_NODE_BACKGROUND
    context.fillRect(0, 0, width, height)
    context.globalAlpha = SVG_NODE_OPACITY
    const imageAspect = (image.naturalWidth || 1) / (image.naturalHeight || 1)
    const fit = imageAspect > width / height
      ? [width, width / imageAspect]
      : [height * imageAspect, height]
    context.drawImage(image, (width - fit[0]) / 2, (height - fit[1]) / 2, fit[0], fit[1])
    // `flipY` alla decodifica, come le altre soglie della costellazione.
    const bitmap = await createImageBitmap(canvas, { imageOrientation: 'flipY' })
    canvas.width = 1
    return { raster: { bitmap, color } }
  } catch {
    return null
  } finally {
    URL.revokeObjectURL(url)
  }
}

/**
 * Crea il nodo animato dentro `parent` (nascosto) e il primo fotogramma per
 * la soglia. `null` se l'SVG non si può preparare: la visita si salta.
 */
export async function createConstellationSvgNode(
  parent: HTMLElement,
  source: { name: string; text: string },
  options: { hue: number; aspect: number; lowPowerMode: boolean },
): Promise<ConstellationSvgNode | null> {
  const variant = pickNodeVariant(previousVariant)
  previousVariant = variant
  const palette = psichePaletteFromHue(options.hue)
  const bandCount = options.lowPowerMode ? HEADROOM_BANDS_LOW_POWER : HEADROOM_BANDS
  const prepared = prepareAnimatedSvgMarkup(source.text, variant, palette, bandCount)
  if (!prepared) return null
  const { svg: parsedSvg, viewBox } = prepared
  const startSeconds = pickSvgStartSeconds()
  const snapshotSvg = parsedSvg.cloneNode(true) as SVGSVGElement
  shiftAnimationBegins(snapshotSvg, startSeconds)
  const snapshot = await rasterizeSvg(new XMLSerializer().serializeToString(snapshotSvg), options.aspect)
  if (!snapshot) return null

  const host = document.createElement('div')
  host.dataset.brainConstellationSvg = source.name
  host.dataset.filterPsicheVariant = variant
  Object.assign(host.style, {
    position: 'absolute',
    inset: '0',
    zIndex: '1',
    opacity: '0',
    display: 'none',
    pointerEvents: 'none',
    background: SVG_NODE_BACKGROUND,
  })
  // Shadow root: gli id dell'SVG (gradienti, ritagli, filtri) non si
  // scontrano con quelli delle altre scene SVG del documento.
  const shadow = host.attachShadow({ mode: 'open' })
  const svg = document.importNode(parsedSvg, true) as SVGSVGElement
  svg.setAttribute('width', '100%')
  svg.setAttribute('height', '100%')
  Object.assign(svg.style, {
    position: 'absolute',
    inset: '0',
    display: 'block',
    opacity: String(SVG_NODE_OPACITY),
  })
  const makeLayer = (image: string, blend: string) => {
    const layer = document.createElement('div')
    Object.assign(layer.style, {
      position: 'absolute',
      inset: '0',
      opacity: '0',
      pointerEvents: 'none',
      backgroundImage: image,
      mixBlendMode: blend,
    })
    return layer
  }
  const scanlines = makeLayer(SCANLINES, 'multiply')
  const neon = makeLayer(NEON_LINES, 'screen')
  shadow.append(svg, neon, scanlines)
  parent.appendChild(host)

  const tears = svg.querySelector('[data-mrs-headroom]')
  const bandGroups = tears ? Array.from(tears.children) : []
  const clipRects = Array.from(svg.querySelectorAll('[id^="mrs-node-band-"] > rect'))
  const [vx, vy, vw, vh] = viewBox
  const fringeWidth = Math.max(2, vw * 0.01)

  // L'orologio SMIL è nostro: fermo, avanzato solo dal suono.
  const smil = svg as SVGSVGElement & { pauseAnimations?: () => void; setCurrentTime?: (t: number) => void }
  smil.pauseAnimations?.()
  smil.setCurrentTime?.(startSeconds)

  let raster: ConstellationSvgRaster | null = snapshot.raster
  let destroyed = false
  let clock = startSeconds
  let lastClockSet = startSeconds
  let lastMotionAt = Number.NaN
  let lastFilter = ''
  let lastBeatIndex: number | null = null
  let lastBurstBeat: number | null = null
  let burstAt = Number.NEGATIVE_INFINITY
  let lastStep = -1
  let tearsVisible = false
  const smoother = new BrainCanvasMotionSmoother()

  const setTears = (visible: boolean) => {
    if (!tears || visible === tearsVisible) return
    tearsVisible = visible
    tears.setAttribute('display', visible ? 'inline' : 'none')
  }

  const drawTears = (elapsed: number, lowPower: boolean) => {
    const step = Math.floor(elapsed / (lowPower ? HEADROOM_STEP_MS_LOW_POWER : HEADROOM_STEP_MS))
    if (step === lastStep) return
    lastStep = step
    bandGroups.forEach((group, index) => {
      const rect = clipRects[index]
      if (!rect) return
      const [minBand, maxBand] = HEADROOM_BAND_HEIGHT
      const bandHeight = vh * (minBand + Math.random() * (maxBand - minBand))
      const y = vy + Math.random() * (vh - bandHeight)
      const shift = (Math.random() - 0.5) * 2 * vw * HEADROOM_MAX_SHIFT
      rect.setAttribute('y', y.toFixed(1))
      rect.setAttribute('height', bandHeight.toFixed(1))
      group.firstElementChild?.setAttribute('transform', `translate(${shift.toFixed(1)} 0)`)
      const fringes = group.querySelectorAll('rect')
      fringes[0]?.setAttribute('x', (vx + shift - fringeWidth / 2).toFixed(1))
      fringes[1]?.setAttribute('x', (vx + shift + vw - fringeWidth / 2).toFixed(1))
    })
  }

  return {
    name: source.name,
    variant,
    takeRaster() {
      const taken = raster
      raster = null
      return taken
    },
    setOpacity(opacity) {
      const value = clamp01(opacity)
      host.style.display = value > 0 ? 'block' : 'none'
      host.style.opacity = String(value)
    },
    update(dtMs, now, input) {
      if (destroyed) return
      const rhythm = input.rhythm
      const audible = rhythm?.active === true
      // Movimento dell'animazione: a spinte sul kick, fermo in silenzio.
      clock += (Math.max(0, dtMs) / 1000) * svgClockRate(audible, rhythm?.kickEnvelope ?? 0, input.energy)
      if (Math.abs(clock - lastClockSet) > 1e-4) {
        lastClockSet = clock
        smil.setCurrentTime?.(clock)
      }

      // Colori a ritmo: dinamiche di Filter Psiche.
      if (input.settings) {
        const raw = calculateFilterPsicheMotion(
          audible ? input.bands : SILENT_BANDS,
          input.settings,
          rhythm ?? undefined,
          input.movingAverages,
        )
        const elapsed = Number.isFinite(lastMotionAt) ? Math.max(0, now - lastMotionAt) : 16
        lastMotionAt = now
        const smooth = smoother.update(
          {
            low: raw.inverseMix,
            lowMid: raw.alternateMix,
            mid: raw.contrast,
            high: raw.highColorMix,
            activity: raw.activity,
            beat: raw.beat,
          },
          elapsed,
          rhythm?.beatDurationMs ?? 500,
          audible,
          input.settings.motionProfile,
        )
        const motion = {
          ...raw,
          activity: smooth.activity,
          beat: Math.max(raw.beat, smooth.beat),
          inverseMix: Math.max(smooth.low, raw.beat * 0.84),
          alternateMix: smooth.lowMid,
          contrast: Math.max(smooth.mid, raw.beat * 0.36),
          highColorMix: smooth.high,
        }
        const dynamics = calculateFilterPsicheColorDynamics(motion, input.regime)
        // Il colpo d'inversione di Filter Psiche (strato `inverted-pulse` in
        // `screen`/`difference`): pieno sui beat forti, lieve altrimenti.
        const invert = Math.min(
          SVG_NODE_MAX_INVERT,
          clamp01(motion.beat > 0.52 ? dynamics.inverseAlpha * 0.9 : dynamics.inverseAlpha * 0.25),
        )
        const filter =
          `hue-rotate(${dynamics.hueDegrees.toFixed(1)}deg) contrast(${dynamics.contrast.toFixed(3)}) ` +
          `saturate(${dynamics.saturation.toFixed(3)}) brightness(${dynamics.brightness.toFixed(3)}) ` +
          `invert(${invert.toFixed(3)})`
        if (filter !== lastFilter) {
          lastFilter = filter
          svg.style.filter = filter
        }
      }

      // Glitch Max Headroom: beat forte a inizio battuta, o fermo reale.
      if (audible && rhythm && rhythm.beat && rhythm.beatIndex !== lastBeatIndex) {
        lastBeatIndex = rhythm.beatIndex
        const kick = clamp01(Math.max(rhythm.beatPulse, rhythm.kickEnvelope))
        if (shouldBurstHeadroom(rhythm.beatIndex, kick, lastBurstBeat, input.settings?.motionProfile)) {
          lastBurstBeat = rhythm.beatIndex
          burstAt = now
          lastStep = -1
        }
      }
      if (input.stalled) {
        burstAt = now
        lastStep = -1
      }
      const elapsed = now - burstAt
      const envelope = headroomEnvelope(elapsed)
      if (envelope > 0.01) {
        setTears(true)
        drawTears(elapsed, input.lowPowerMode)
        if (tears) (tears as SVGGElement).style.opacity = String(envelope)
        scanlines.style.opacity = String(envelope * 0.8)
        neon.style.opacity = String(envelope * 0.35)
      } else if (tearsVisible) {
        setTears(false)
        scanlines.style.opacity = '0'
        neon.style.opacity = '0'
      }
    },
    destroy() {
      destroyed = true
      smoother.reset()
      raster?.bitmap.close?.()
      raster = null
      host.remove()
    },
  }
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0))
}

function wrap01(value: number): number {
  return value - Math.floor(value)
}

function hslToRgb(h: number, s: number, l: number): Vec3 {
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h * 6) % 2) - 1))
  const m = l - c / 2
  const sector = Math.floor(h * 6) % 6
  const table: Vec3[] = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]]
  const [r, g, b] = table[sector]
  return [r + m, g + m, b + m]
}

function rgbToHex(rgb: Vec3): string {
  return `#${rgb.map((v) => Math.round(clamp01(v) * 255).toString(16).padStart(2, '0')).join('')}`
}
