// VARCO DOMINA — dimensione della memoria (PIANO-067, brief §10–19, nota
// del Vicario §11–13, §16).
//
// Responsabilità tenute distinte (nota §3):
// - sorgente fotografica: `createDominaPhotoLibrary` (cartella
//   `config/domina-images/`, mazzo senza reinserimento, foto illeggibili
//   escluse, una sola foto in anticipo);
// - riproduzione attraverso i renderer ordinari: `createDominaTrack`, che
//   usa l'host e il selettore ordinari passati dal controller e le cadenze
//   ordinarie dei fotogrammi — nessuna libreria di effetti DOMINA;
// - riaffioramento: filtro percettivo sul livello delle foto, guidato dal
//   progresso della dimensione (ciclo), mai dalla singola foto;
// - indicatore temporale e scritte: `createDominaHud`, livello proprio sopra
//   le foto; la data si disegna una volta per ingresso (invariante, §17).
//
// Isolamento delle memorie (nota §7): nulla di qui entra in
// `rasterPreviewBlobs`, nel moto di coscienza, nell'archivio dei sogni o
// nella Riattivazione. Le foto vivono solo in questo modulo e si liberano
// all'uscita.

import type { AppSettings, BandEnergies } from '@shared/types'
import type { DreamStory, PsychedelScene } from '@shared/brain/brainTypes'
import type { BrainBioPerceptionState } from './brainBioPerception'
import type { BrainFrameMorphPattern } from './brainFrameMotion'
import { brainLog, brainWarn } from './brainLog'
import type { BrainRendererImageSource } from './brainRendererPlugin'
import type { BrainRhythmState } from './brainRhythm'
import type { BrainSceneRendererController } from './brainSvgScene'
import { createDominaDeck, dominaPerception, formatDominaDate, type DominaDate, type DominaDeck } from './brainVarcoDominaCycle'

// Foto ridotte prima di entrare nei renderer: le analisi per pixel sono
// tarate su raster di poche centinaia di pixel. Il file originale non si
// tocca (brief §11).
export const DOMINA_PHOTO_MAX_SIDE = 1_600
const DOMINA_PHOTO_QUALITY = 0.92

export type DominaPhotoSource = {
  list(): Promise<string[]>
  read(name: string): Promise<Uint8Array>
}

export type DominaPhoto = {
  name: string
  raster: Blob
  palette: DreamStory['palette']
}

const toHex = (r: number, g: number, b: number) =>
  `#${[r, g, b].map((value) => Math.round(Math.max(0, Math.min(255, value))).toString(16).padStart(2, '0')).join('')}`

// Cinque colori della foto per il contratto del plugin (`palette`), per
// quintili di luminanza su una miniatura: un ingresso del contratto, non
// un'analisi di renderer.
export function dominaPaletteFromPixels(data: Uint8ClampedArray): DreamStory['palette'] {
  const pixels: [number, number, number, number][] = []
  for (let i = 0; i + 3 < data.length; i += 4) {
    const luma = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]
    pixels.push([luma, data[i], data[i + 1], data[i + 2]])
  }
  if (pixels.length === 0) return ['#1a1214', '#3a2a2c', '#6a5048', '#a88a70', '#e8d8c0']
  pixels.sort((a, b) => a[0] - b[0])
  const palette: string[] = []
  for (let band = 0; band < 5; band++) {
    const from = Math.floor((band / 5) * pixels.length)
    const to = Math.max(from + 1, Math.floor(((band + 1) / 5) * pixels.length))
    let r = 0
    let g = 0
    let b = 0
    for (let i = from; i < to; i++) {
      r += pixels[i][1]
      g += pixels[i][2]
      b += pixels[i][3]
    }
    const n = to - from
    palette.push(toHex(r / n, g / n, b / n))
  }
  return palette as DreamStory['palette']
}

// Decodifica, riduce e ricodifica. `null` se il file non è un'immagine
// leggibile: la foto viene esclusa senza interrompere Brain.
export async function prepareDominaPhoto(name: string, bytes: Uint8Array): Promise<DominaPhoto | null> {
  let bitmap: ImageBitmap | null = null
  try {
    bitmap = await createImageBitmap(new Blob([bytes as BlobPart]))
    if (bitmap.width < 2 || bitmap.height < 2) return null
    const scale = Math.min(1, DOMINA_PHOTO_MAX_SIDE / Math.max(bitmap.width, bitmap.height))
    const width = Math.max(2, Math.round(bitmap.width * scale))
    const height = Math.max(2, Math.round(bitmap.height * scale))
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(bitmap, 0, 0, width, height)
    const raster = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', DOMINA_PHOTO_QUALITY),
    )
    if (!raster) return null
    const thumb = document.createElement('canvas')
    thumb.width = 24
    thumb.height = 24
    const thumbCtx = thumb.getContext('2d', { willReadFrequently: true })
    let palette = dominaPaletteFromPixels(new Uint8ClampedArray())
    if (thumbCtx) {
      thumbCtx.drawImage(canvas, 0, 0, 24, 24)
      palette = dominaPaletteFromPixels(thumbCtx.getImageData(0, 0, 24, 24).data)
    }
    canvas.width = 0
    canvas.height = 0
    return { name, raster, palette }
  } catch {
    return null
  } finally {
    bitmap?.close()
  }
}

export type DominaPhotoLibrary = {
  // Elenca la cartella e prepara la prima foto valida. Non apre nulla.
  preflight(): Promise<{ ok: true; count: number } | { ok: false; reason: string }>
  // Foto successiva (già preparata in anticipo quando possibile); `null`
  // quando non resta più nessuna foto leggibile.
  take(): Promise<DominaPhoto | null>
  size(): number
  clear(): void
}

export function createDominaPhotoLibrary(source: DominaPhotoSource | null): DominaPhotoLibrary {
  let deck: DominaDeck | null = null
  let ahead: Promise<DominaPhoto | null> | null = null
  let generation = 0

  const load = async (token: number): Promise<DominaPhoto | null> => {
    while (deck && token === generation) {
      const name = deck.next()
      if (!name || !source) return null
      let photo: DominaPhoto | null = null
      try {
        photo = await prepareDominaPhoto(name, await source.read(name))
      } catch {
        photo = null
      }
      if (token !== generation) return null
      if (photo) return photo
      deck.exclude(name)
      brainWarn('domina', 'fotografia illeggibile; esclusa dalla selezione', { name, remaining: deck.size() })
    }
    return null
  }

  return {
    async preflight() {
      generation += 1
      const token = generation
      ahead = null
      if (!source) return { ok: false, reason: 'sorgente fotografica non disponibile' }
      let names: string[] = []
      try {
        names = await source.list()
      } catch {
        names = []
      }
      if (token !== generation) return { ok: false, reason: 'annullato' }
      if (names.length === 0) return { ok: false, reason: 'config/domina-images/ assente o vuota' }
      deck = createDominaDeck(names)
      const first = load(token)
      ahead = first
      const photo = await first
      if (token !== generation) return { ok: false, reason: 'annullato' }
      if (!photo) {
        deck = null
        ahead = null
        return { ok: false, reason: 'nessuna fotografia leggibile in config/domina-images/' }
      }
      ahead = Promise.resolve(photo)
      return { ok: true, count: deck.size() }
    },
    async take() {
      const token = generation
      const current = ahead ?? load(token)
      const photo = await current
      if (token !== generation) return null
      // La successiva si prepara mentre questa è in scena (nota §9: carico
      // progressivo, una sola foto in anticipo).
      ahead = photo ? load(token) : null
      return photo
    },
    size() {
      return deck?.size() ?? 0
    },
    clear() {
      generation += 1
      deck = null
      ahead = null
    },
  }
}

// --- HUD: data OSD, varco in attesa, connessione (brief §10, §17; disp.
// Capo Supremo 2026-11-28) -------------------------------------------------
//
// Tre scritte su un livello proprio, sopra le foto e mai filtrate:
// - la data OSD `15.06.1999 - 01:37` (font bitmap 5×7 da camcorder);
// - durante il viaggio, ai due lati, «VARCO DOMINA» che lampeggia come un
//   apparecchio in attesa di connessione;
// - dentro DOMINA, in alto al centro, «DOMINA SPACE-TIME CONNECTION ACTIVE» in stile
//   cyberpunk e in alto a destra il conto alla rovescia «CONNECTION LOST IN 00:37».

// Font bitmap 5×7 alla maniera dei generatori di caratteri OSD dei
// camcorder, a griglia di pixel. Niente sette segmenti.
const GLYPHS: Record<string, string[]> = {
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
  '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
  '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'],
  '3': ['11111', '00010', '00100', '00010', '00001', '10001', '01110'],
  '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
  '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
  '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
  '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
  '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'],
  '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'],
  '.': ['00000', '00000', '00000', '00000', '00000', '01100', '01100'],
  ':': ['00000', '01100', '01100', '00000', '01100', '01100', '00000'],
  '-': ['00000', '00000', '00000', '11111', '00000', '00000', '00000'],
  ' ': ['00000', '00000', '00000', '00000', '00000', '00000', '00000'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  D: ['11100', '10010', '10001', '10001', '10001', '10010', '11100'],
  I: ['01110', '00100', '00100', '00100', '00100', '00100', '01110'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  N: ['10001', '10001', '11001', '10101', '10011', '10001', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
}

export function dominaGlyph(char: string): string[] | null {
  return GLYPHS[char] ?? null
}

// Disegna un testo OSD in un canvas; `heightFraction` = altezza del
// carattere rispetto allo schermo.
function drawOsdText(canvas: HTMLCanvasElement, text: string, screenHeight: number, heightFraction: number): void {
  const dot = Math.max(2, Math.round((screenHeight * heightFraction) / 7))
  const advance = 6
  const pad = 2
  canvas.width = (text.length * advance + pad * 2) * dot
  canvas.height = (7 + pad * 2) * dot
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.imageSmoothingEnabled = false
  const paint = (color: string, dx: number, dy: number) => {
    ctx.fillStyle = color
    for (let index = 0; index < text.length; index++) {
      const glyph = dominaGlyph(text[index])
      if (!glyph) continue
      for (let row = 0; row < 7; row++) {
        for (let col = 0; col < 5; col++) {
          if (glyph[row][col] !== '1') continue
          ctx.fillRect((pad + index * advance + col) * dot + dx, (pad + row) * dot + dy, dot, dot)
        }
      }
    }
  }
  // Bordo scuro dei generatori OSD, poi il bianco leggermente caldo.
  paint('rgba(0, 0, 0, 0.55)', Math.max(1, dot / 3), Math.max(1, dot / 3))
  paint('#f1efe4', 0, 0)
  // Minima contaminazione del segnale: alone orizzontale fisso.
  canvas.style.filter = 'blur(0.4px) drop-shadow(1px 0 0 rgba(255, 240, 220, 0.18))'
}

export const DOMINA_PASSAGE_LABEL = 'VARCO DOMINA'
export const DOMINA_CONNECTION_LABEL = 'DOMINA SPACE-TIME CONNECTION ACTIVE'

export function formatConnectionCountdown(remainingMs: number): string {
  const seconds = Math.max(0, Math.ceil(remainingMs / 1000))
  const minutes = Math.floor(seconds / 60)
  return `CONNECTION LOST IN ${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`
}

// Lampeggio da apparecchio in attesa di connessione: 0,6 s acceso, 0,5 s
// spento. Lento, nessun lampo a pieno schermo.
export const DOMINA_PASSAGE_BLINK_ON_MS = 600
export const DOMINA_PASSAGE_BLINK_PERIOD_MS = 1_100

export function dominaPassageBlinkOn(elapsedMs: number): boolean {
  return elapsedMs % DOMINA_PASSAGE_BLINK_PERIOD_MS < DOMINA_PASSAGE_BLINK_ON_MS
}

export type DominaHudState = {
  date: 'right' | 'left' | 'hidden'
  // Millisecondi dall'apertura del varco, durante il viaggio; null altrove.
  passageElapsedMs: number | null
  // Tempo alla caduta della connessione dentro DOMINA; null altrove.
  connectionRemainingMs: number | null
}

export type DominaHud = {
  element: HTMLElement
  setDate(date: DominaDate | null): void
  update(state: DominaHudState): void
  destroy(): void
}

const OSD_FADE_MS = 700
const CYBER_FONT = '"OCR A Std", "OCR A Extended", "Share Tech Mono", "Courier New", monospace'

export function createDominaHud(parent: HTMLElement): DominaHud {
  const element = document.createElement('div')
  element.dataset.brainPhase = 'domina-hud'
  Object.assign(element.style, { position: 'absolute', inset: '0', zIndex: '8', pointerEvents: 'none' })
  const screenHeight = () => parent.clientHeight || window.innerHeight

  const osdCanvas = (style: Partial<CSSStyleDeclaration>) => {
    const canvas = document.createElement('canvas')
    Object.assign(canvas.style, {
      position: 'absolute',
      imageRendering: 'pixelated',
      opacity: '0',
      transition: `opacity ${OSD_FADE_MS}ms ease`,
      ...style,
    })
    element.appendChild(canvas)
    return canvas
  }
  const dateRight = osdCanvas({ bottom: '6%', right: '4%' })
  const dateLeft = osdCanvas({ bottom: '6%', left: '4%' })
  // Scritta «VARCO DOMINA» ai lati tolta (disp. Capo Supremo 2026-11-28).

  // Riga cyberpunk: neon ciano con controcampo magenta, maiuscolo spaziato.
  const cyber = (style: Partial<CSSStyleDeclaration>) => {
    const node = document.createElement('div')
    Object.assign(node.style, {
      position: 'absolute',
      bottom: '2.2%',
      fontFamily: CYBER_FONT,
      fontSize: '2vh',
      fontWeight: '700',
      letterSpacing: '0.22em',
      whiteSpace: 'nowrap',
      color: '#7ff6ff',
      textShadow: '-1px 0 rgba(255, 40, 200, 0.85), 1px 0 rgba(0, 255, 240, 0.6), 0 0 8px rgba(80, 240, 255, 0.55)',
      opacity: '0',
      transition: `opacity ${OSD_FADE_MS}ms ease`,
      ...style,
    })
    element.appendChild(node)
    return node
  }
  // In alto al centro (disp. Capo Supremo 2026-11-28).
  const connection = cyber({ left: '50%', top: '3%', bottom: 'auto', transform: 'translateX(-50%)' })
  connection.textContent = DOMINA_CONNECTION_LABEL
  // In alto a destra (disp. Capo Supremo 2026-11-28).
  const countdown = cyber({ right: '4%', top: '3%', bottom: 'auto', color: '#ff7ad9', textShadow: '-1px 0 rgba(0, 255, 240, 0.7), 1px 0 rgba(255, 40, 200, 0.7), 0 0 8px rgba(255, 90, 210, 0.5)' })
  parent.appendChild(element)
  let countdownText = ''

  return {
    element,
    setDate(date) {
      const text = date ? formatDominaDate(date) : ''
      drawOsdText(dateRight, text, screenHeight(), 0.026)
      drawOsdText(dateLeft, text, screenHeight(), 0.026)
    },
    update(state) {
      dateRight.style.opacity = state.date === 'right' ? '0.94' : '0'
      dateLeft.style.opacity = state.date === 'left' ? '0.94' : '0'
      const inside = state.connectionRemainingMs !== null
      connection.style.opacity = inside ? '0.95' : '0'
      countdown.style.opacity = inside ? '0.95' : '0'
      if (inside) {
        const text = formatConnectionCountdown(state.connectionRemainingMs as number)
        if (text !== countdownText) {
          countdown.textContent = text
          countdownText = text
        }
      }
    },
    destroy() {
      element.remove()
    },
  }
}

// --- Riproduzione attraverso i renderer ordinari -------------------------

export type DominaFrameTiming = { transitionMs: number; holdMs: number; totalMs: number }

export type DominaTrackDeps = {
  // Host ordinario dei renderer Brain (selettore, eleggibilità, regimi,
  // pressione, rete di sicurezza), come per i fotogrammi delle storie.
  createHost(
    container: HTMLElement,
    scene: PsychedelScene,
    photo: DominaPhoto,
    getImageSources: () => BrainRendererImageSource[],
    // Numero progressivo della foto nella permanenza (da 0).
    index: number,
  ): BrainSceneRendererController
  // Cadenze ordinarie dei fotogrammi (nota §12).
  frameTiming(beatDurationMs: number, pattern: BrainFrameMorphPattern): DominaFrameTiming
  pickPattern(previous: BrainFrameMorphPattern | null): BrainFrameMorphPattern
  smootherstep(value: number): number
}

export type DominaTrackFrame = {
  now: number
  rhythm: BrainRhythmState
  bands: BandEnergies
  movingAverages?: BandEnergies
  settings: AppSettings | null
  flash: { active: boolean; intensity: number }
  perception: BrainBioPerceptionState | null
  // Progresso del riaffioramento della dimensione (0..1).
  emergence: number
  // Presa sul presente: 1 in DOMINA, scende a 0 nel ritorno.
  presence: number
  lowPowerMode: boolean
  // Varco Percettivo dei renderer ordinari (glitch/passthrough dell'host),
  // con le stesse fonti dei raster delle storie: fermi reali dei frame e
  // carico GPU in corso (disp. Capo Supremo 2026-11-28).
  resourcePressure: boolean
}

export type DominaTrack = {
  layer: HTMLElement
  // Avvia la prima foto (dopo il preflight).
  begin(beatDurationMs: number): Promise<boolean>
  update(frame: DominaTrackFrame): void
  // Vero quando la libreria non ha più foto leggibili.
  exhausted(): boolean
  destroy(): void
}

const fallbackSvg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 9"><rect width="16" height="9" fill="#120c0e"/></svg>'

// --- Ripresa VHS (disp. Capo Supremo 2026-11-28) -------------------------
//
// «Nel varco domina le foto e i raster e i renderer devono stare dietro un
// filtro che simula anche leggermente la ripresa con VHS.» Il filtro di
// colore si aggiunge a quello del riaffioramento sullo strato delle foto;
// sopra lo strato, un velo con righe di scansione, grana, vignetta e la
// banda disturbata in basso tipica del cambio testine. Il velo sta fuori
// dallo strato, così le righe restano nitide anche quando le foto sono
// sfocate. Check Silenzio: la grana si rinnova solo con la musica; nel
// silenzio il velo resta fermo. Check Costo: una tela di grana a 320×270
// rinnovata al più 15 volte al secondo (8 in low power), il resto è CSS.
// Nota: la nota del Vicario del 28/11 (§2) sospendeva il VHS diegetico
// automatico; questo filtro è una decisione esplicita del Capo Supremo,
// limitato a DOMINA.

const DOMINA_VHS_MIN_BLUR = 0
const DOMINA_VHS_SATURATION = 1
const DOMINA_VHS_TONE = 'sepia(0.03)'
const DOMINA_VHS_GRAIN_SIZE = { width: 320, height: 270 }
const DOMINA_VHS_GRAIN_MS = 1_000 / 15
const DOMINA_VHS_GRAIN_LOW_POWER_MS = 1_000 / 8

export type DominaVhsVeil = {
  update(opacity: number, musical: boolean, now: number, lowPowerMode: boolean): void
  destroy(): void
}

export function createDominaVhsVeil(parent: HTMLElement): DominaVhsVeil {
  const veil = document.createElement('div')
  veil.dataset.brainPhase = 'domina-vhs'
  Object.assign(veil.style, {
    position: 'absolute',
    inset: '0',
    zIndex: '2',
    pointerEvents: 'none',
    opacity: '0',
    overflow: 'hidden',
  })
  const part = (style: Partial<CSSStyleDeclaration>) => {
    const node = document.createElement('div')
    Object.assign(node.style, { position: 'absolute', inset: '0', pointerEvents: 'none', ...style })
    veil.appendChild(node)
    return node
  }
  // Righe di scansione e vignetta.
  part({
    backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,0.03) 0px, rgba(0,0,0,0.03) 1px, rgba(0,0,0,0) 1px, rgba(0,0,0,0) 3px)',
  })
  part({
    background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 74%, rgba(0,0,0,0.1) 100%)',
  })
  // Leggera frangia cromatica ai bordi verticali del quadro.
  part({
    background: 'linear-gradient(90deg, rgba(255,40,90,0.02) 0%, rgba(0,0,0,0) 6%, rgba(0,0,0,0) 94%, rgba(40,170,255,0.02) 100%)',
    mixBlendMode: 'screen',
  })
  // Grana.
  const grain = document.createElement('canvas')
  grain.width = DOMINA_VHS_GRAIN_SIZE.width
  grain.height = DOMINA_VHS_GRAIN_SIZE.height
  Object.assign(grain.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    opacity: '0.018',
    mixBlendMode: 'overlay',
    imageRendering: 'pixelated',
  })
  veil.appendChild(grain)
  // Banda del cambio testine, in basso.
  const headSwitch = document.createElement('canvas')
  headSwitch.width = DOMINA_VHS_GRAIN_SIZE.width
  headSwitch.height = 6
  Object.assign(headSwitch.style, {
    position: 'absolute',
    left: '0',
    right: '0',
    bottom: '0',
    width: '100%',
    height: '2.6%',
    pointerEvents: 'none',
    opacity: '0.12',
    mixBlendMode: 'screen',
    filter: 'blur(0.6px)',
  })
  veil.appendChild(headSwitch)
  parent.appendChild(veil)

  const grainCtx = grain.getContext('2d')
  const headCtx = headSwitch.getContext('2d')
  const grainImage = grainCtx?.createImageData(grain.width, grain.height) ?? null
  const headImage = headCtx?.createImageData(headSwitch.width, headSwitch.height) ?? null
  let lastGrainAt = -Infinity
  let lastOpacity = ''

  const refresh = () => {
    if (grainCtx && grainImage) {
      // Rumore a strisce orizzontali: ogni campione dura qualche pixel in
      // larghezza, come il rumore di luminanza del nastro.
      const data = grainImage.data
      const width = grain.width
      for (let y = 0; y < grain.height; y++) {
        let v = Math.random() * 255
        for (let x = 0; x < width; x++) {
          if (Math.random() < 0.3) v = Math.random() * 255
          const i = (y * width + x) * 4
          data[i] = v
          data[i + 1] = v
          data[i + 2] = v
          data[i + 3] = 255
        }
      }
      grainCtx.putImageData(grainImage, 0, 0)
    }
    if (headCtx && headImage) {
      const data = headImage.data
      for (let y = 0; y < headSwitch.height; y++) {
        const shift = Math.floor(Math.random() * 12)
        for (let x = 0; x < headSwitch.width; x++) {
          const i = (y * headSwitch.width + x) * 4
          const v = ((x + shift) % 9 < 2 ? 200 : 40) + Math.random() * 55
          data[i] = v
          data[i + 1] = v * 0.92
          data[i + 2] = v
          data[i + 3] = 255
        }
      }
      headCtx.putImageData(headImage, 0, 0)
    }
  }
  refresh()

  return {
    update(opacity, musical, now, lowPowerMode) {
      const value = Math.max(0, Math.min(1, opacity)).toFixed(3)
      if (value !== lastOpacity) {
        veil.style.opacity = value
        lastOpacity = value
      }
      if (!musical || Number(value) <= 0.001) return
      const interval = lowPowerMode ? DOMINA_VHS_GRAIN_LOW_POWER_MS : DOMINA_VHS_GRAIN_MS
      if (now - lastGrainAt < interval) return
      lastGrainAt = now
      refresh()
    },
    destroy() {
      veil.remove()
    },
  }
}

export function createDominaTrack(
  parent: HTMLElement,
  library: DominaPhotoLibrary,
  deps: DominaTrackDeps,
): DominaTrack {
  const layer = document.createElement('div')
  layer.dataset.brainPhase = 'domina'
  Object.assign(layer.style, {
    position: 'absolute',
    inset: '0',
    zIndex: '1',
    overflow: 'hidden',
    pointerEvents: 'none',
    opacity: '0',
    background: '#050304',
  })
  parent.appendChild(layer)
  const vhs = createDominaVhsVeil(parent)

  type Slot = { host: BrainSceneRendererController; photo: DominaPhoto; scene: PsychedelScene }
  let current: Slot | null = null
  let outgoing: Slot | null = null
  let previousPhoto: DominaPhoto | null = null
  let upcoming: DominaPhoto | null = null
  let pattern: BrainFrameMorphPattern | null = null
  let timing: DominaFrameTiming = { transitionMs: 6_000, holdMs: 6_000, totalMs: 12_000 }
  let frameElapsedMs = 0
  let transitionElapsedMs = 0
  let lastNow: number | null = null
  let loading = false
  let empty = false
  let destroyed = false
  let lastPerception: BrainBioPerceptionState | null = null
  let lastFilter = ''
  let sequence = 0
  // Riaffioramento pieno entro la comparsa della prima foto (10–15 s), non
  // al ritmo della connessione, che con quelle lunghe arrivava a ~28 s
  // (disp. Capo Supremo 2026-11-28).
  let entryElapsedMs = 0
  let entryFadeMs: number | null = null

  const sourcesFor = (slot: () => Slot | null) => (): BrainRendererImageSource[] => {
    const active = slot()
    if (!active) return []
    const list: BrainRendererImageSource[] = [{
      id: active.scene.frameId,
      role: 'current',
      scene: active.scene,
      raster: active.photo.raster,
      narrativeHints: [],
    }]
    const add = (photo: DominaPhoto | null, role: 'previous' | 'next') => {
      if (!photo || photo === active.photo) return
      list.push({
        id: `domina:${photo.name}`,
        role,
        scene: { frameId: `domina:${photo.name}`, description: '', svg: fallbackSvg, raster: photo.raster },
        raster: photo.raster,
        narrativeHints: [],
      })
    }
    add(previousPhoto, 'previous')
    add(upcoming, 'next')
    return list
  }

  const show = (photo: DominaPhoto, beatDurationMs: number) => {
    sequence += 1
    pattern = deps.pickPattern(pattern)
    timing = deps.frameTiming(beatDurationMs, pattern)
    const scene: PsychedelScene = {
      frameId: `domina:${photo.name}`,
      description: '',
      svg: fallbackSvg,
      raster: photo.raster,
    }
    outgoing?.host.destroy()
    outgoing = current
    if (outgoing) outgoing.host.element.style.zIndex = '1'
    if (current) previousPhoto = current.photo
    let slot: Slot | null = null
    const host = deps.createHost(layer, scene, photo, sourcesFor(() => slot), sequence - 1)
    slot = { host, photo, scene }
    current = slot
    host.element.style.zIndex = '2'
    host.setMorphPattern(pattern)
    host.setOpacity(outgoing ? 0 : 1)
    if (outgoing) host.setTransition(0, 'enter', outgoing.host.getMorphShapes())
    lastPerception = null
    frameElapsedMs = 0
    transitionElapsedMs = outgoing ? 0 : timing.transitionMs
    brainLog('domina', 'fotografia in scena', {
      name: photo.name,
      sequence,
      pattern,
      plannedDurationMs: Math.round(timing.totalMs),
    })
  }

  const fetchNext = () => {
    if (loading || empty || destroyed) return
    loading = true
    void library.take().then((photo) => {
      loading = false
      if (destroyed) return
      if (!photo) {
        empty = true
        brainWarn('domina', 'nessuna fotografia leggibile rimasta')
        return
      }
      upcoming = photo
    })
  }

  return {
    layer,

    async begin(beatDurationMs) {
      const photo = await library.take()
      if (destroyed) return false
      if (!photo) {
        empty = true
        return false
      }
      show(photo, beatDurationMs)
      entryFadeMs = timing.transitionMs
      entryElapsedMs = 0
      fetchNext()
      return true
    },

    update(frame) {
      if (destroyed) return
      const dt = lastNow === null ? 0 : Math.min(100, Math.max(0, frame.now - lastNow))
      lastNow = frame.now
      // Riaffioramento della dimensione: lo stesso valore qualunque foto sia
      // in scena (brief §14). Nel ritorno la presa sul presente si allenta.
      const screenHeight = parent.clientHeight || window.innerHeight
      const maxBlur = (frame.lowPowerMode ? 18 : 30) * (screenHeight / 1080)
      // Il riaffioramento non è mai più lento della comparsa della prima
      // foto (10–15 s): opacità, nitidezza e colore pieni entro quel tempo
      // (disp. Capo Supremo 2026-11-28, «si deve vedere prima e più
      // nettamente»). Il tempo dell'ingresso scorre come il riaffioramento.
      entryElapsedMs += dt
      const entryProgress = entryFadeMs === null ? 0 : Math.min(1, entryElapsedMs / Math.max(1, entryFadeMs))
      const view = dominaPerception(Math.max(frame.emergence, entryProgress), maxBlur)
      const presence = Math.max(0, Math.min(1, frame.presence))
      // Ripresa VHS leggera (disp. Capo Supremo 2026-11-28): un minimo di
      // morbidezza anche a fuoco pieno, colore un poco slavato e caldo.
      const blur = Math.max(DOMINA_VHS_MIN_BLUR * (screenHeight / 1080), view.blurPx + (1 - presence) * maxBlur * 0.6)
      const filter =
        `blur(${(Math.round(blur * 4) / 4).toFixed(2)}px) ` +
        `saturate(${(view.saturation * DOMINA_VHS_SATURATION).toFixed(3)}) contrast(${view.contrast.toFixed(3)}) ` +
        `brightness(${view.brightness.toFixed(3)}) ${DOMINA_VHS_TONE}`
      if (filter !== lastFilter) {
        layer.style.filter = filter
        lastFilter = filter
      }
      const photoOpacity = view.opacity
      layer.style.opacity = (photoOpacity * presence).toFixed(3)
      vhs.update(photoOpacity * presence, frame.rhythm.active === true, frame.now, frame.lowPowerMode)

      const rhythm = frame.rhythm
      // Come i fotogrammi delle storie: il tempo del fotogramma scorre solo
      // con la musica, il cambio cade sul beat (Check Silenzio/Beatmatch).
      if (rhythm.active === true) {
        frameElapsedMs += dt
        transitionElapsedMs += dt
      }
      const beatAligned = rhythm.beat || rhythm.beatPhase <= 0.07 || rhythm.beatPhase >= 0.93
      if (
        current && upcoming && presence >= 1 && rhythm.active === true &&
        frameElapsedMs >= timing.totalMs &&
        (beatAligned || frameElapsedMs >= timing.totalMs + 2_000)
      ) {
        const next = upcoming
        upcoming = null
        show(next, rhythm.beatDurationMs)
        fetchNext()
      } else if (!upcoming) {
        fetchNext()
      }

      const transition = outgoing ? deps.smootherstep(transitionElapsedMs / Math.max(1, timing.transitionMs)) : 1
      current?.host.setOpacity(outgoing ? transition : 1)
      outgoing?.host.setOpacity(1 - transition)
      current?.host.setTransition(transition, 'enter', outgoing?.host.getMorphShapes() ?? [])
      outgoing?.host.setTransition(transition, 'exit')
      current?.host.setResourcePressure(frame.resourcePressure)
      outgoing?.host.setResourcePressure(frame.resourcePressure)
      if (frame.perception && frame.perception !== lastPerception) {
        current?.host.setPerception?.(frame.perception)
        outgoing?.host.setPerception?.(frame.perception)
        lastPerception = frame.perception
      }
      if (transition >= 1 && outgoing) {
        outgoing.host.destroy()
        outgoing = null
      }
      if (frame.settings) {
        current?.host.update(frame.bands, frame.settings, frame.now, rhythm, frame.movingAverages, frame.flash)
        outgoing?.host.update(frame.bands, frame.settings, frame.now, rhythm, frame.movingAverages, frame.flash)
      }
    },

    exhausted() {
      return empty && !upcoming && current === null
    },

    destroy() {
      destroyed = true
      outgoing?.host.destroy()
      current?.host.destroy()
      outgoing = null
      current = null
      upcoming = null
      previousPhoto = null
      library.clear()
      layer.remove()
      vhs.destroy()
    },
  }
}
