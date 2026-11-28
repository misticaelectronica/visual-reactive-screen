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
// - nessun glitch dentro il nodo (disp. Capo Supremo 2026-11-15: «toglierei
//   il glitch quando entriamo nel nodo [...], quel glitch è troppo forte, o
//   lo attenui o lo togli del tutto»): tolto del tutto, sia sul beat sia sui
//   fermi dei frame.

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

// Il nero dell'SVG resta nero (disp. Capo Supremo 2026-11-28: «non deve
// cambiare il fondo nero»): sul nero puro la tabella vale 0 e sale al colore
// della variante entro il primo campione (luminanza 1/16).
function keepBlack(fn: (x: number) => Vec3): (x: number) => Vec3 {
  return (x) => {
    const k = clamp01(x * (TABLE_SAMPLES - 1))
    const value = fn(x)
    return [value[0] * k, value[1] * k, value[2] * k]
  }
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
    const tables = tableOf(keepBlack((light) => {
      const shadow = mixColor(c[0], c[2], light * 1.7)
      return mixColor(shadow, c[4], (light - 0.42) * 1.72)
    }))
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
  const tables = tableOf(keepBlack((light) =>
    light < 0.34
      ? mixColor(c[0], c[1], light / 0.34)
      : light < 0.68
        ? mixColor(c[1], c[3], (light - 0.34) / 0.34)
        : mixColor(c[3], c[4], (light - 0.68) / 0.32),
  ))
  return (
    `<feColorMatrix in="SourceGraphic" type="matrix" values="${GRAY_MATRIX}" result="gray"/>` +
    transfer(tables, 'gray', 'ramp') +
    '<feColorMatrix in="SourceGraphic" type="matrix" values="0 0 1 0 0  1 0 0 0 0  0 1 0 0 0  0 0 0 1 0" result="swap"/>' +
    '<feComposite in="ramp" in2="swap" operator="arithmetic" k1="0" k2="0.82" k3="0.18" k4="0"/>'
  )
}

// --- Preparazione del markup -----------------------------------------------

const SVG_NS = 'http://www.w3.org/2000/svg'
const CONTENT_ID = 'mrs-node-content'
const FILTER_ID = 'mrs-node-psiche'
const KEEP_AT_ROOT = new Set(['defs', 'title', 'desc', 'metadata', 'style', 'animate', 'animateTransform', 'animateMotion', 'set'])

export type PreparedSvgMarkup = {
  svg: SVGSVGElement
  viewBox: [number, number, number, number]
}

/**
 * Prepara l'SVG: tutto il contenuto in un gruppo con il filtro della
 * variante.
 */
export function prepareAnimatedSvgMarkup(
  text: string,
  variant: FilterPsicheVariant,
  palette: readonly string[],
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
// piena opacità». Fondo nero puro, uguale al nero degli SVG (2026-11-28: il
// quasi nero della rete faceva bande ai lati), SVG al 75%.
export const SVG_NODE_BACKGROUND = '#000000'
export const SVG_NODE_OPACITY = 0.75
// Solo le varianti di Filter Psiche che lasciano scuro il buio: le altre
// (inverted-pulse, chromatic-negative, solarized-echo) schiariscono i fondi
// scuri.
export const SVG_NODE_VARIANTS: readonly FilterPsicheVariant[] = ['acid-duotone', 'thermal-dream']

// Filtro CSS dei colori a ritmo, senza toccare il nero (disp. Capo Supremo
// 2026-11-28): niente lampo d'inversione (portava il nero al 12% di grigio)
// e contrasto mai sotto 1 (sotto 1 solleva il nero). Tinta, saturazione e
// luminosità moltiplicano e lasciano il nero com'è.
export function svgNodeColorFilter(dynamics: {
  hueDegrees: number
  contrast: number
  saturation: number
  brightness: number
}): string {
  return (
    `hue-rotate(${dynamics.hueDegrees.toFixed(1)}deg) contrast(${Math.max(1, dynamics.contrast).toFixed(3)}) ` +
    `saturate(${dynamics.saturation.toFixed(3)}) brightness(${dynamics.brightness.toFixed(3)})`
  )
}
const SNAPSHOT_MAX_WIDTH = 960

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
    // Colore del campo: quello dell'SVG come appare, alla sua opacità sul fondo scuro.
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
  const prepared = prepareAnimatedSvgMarkup(source.text, variant, palette)
  if (!prepared) return null
  const { svg: parsedSvg } = prepared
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
  shadow.append(svg)
  parent.appendChild(host)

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
  const smoother = new BrainCanvasMotionSmoother()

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
        const filter = svgNodeColorFilter(dynamics)
        if (filter !== lastFilter) {
          lastFilter = filter
          svg.style.filter = filter
        }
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
