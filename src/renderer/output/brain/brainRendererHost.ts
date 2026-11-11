import type { AppSettings, BandEnergies, BrainRendererId } from '@shared/types'
import { BRAIN_CONFIG } from '@shared/brain/brainConfig'
import type { BrainFrameMorphPattern } from './brainFrameMotion'
import type { BrainRhythmState } from './brainRhythm'
import type {
  BrainFlashState,
  BrainMorphShape,
  BrainSceneRendererController,
} from './brainSvgScene'
import type {
  BrainRendererPluginContext,
  BrainRendererRegistry,
} from './brainRendererPlugin'
import { brainLog, brainWarn } from './brainLog'
import type { BrainBioPerceptionState, BrainBioRegime } from './brainBioPerception'

const SWITCH_DURATION_MS = 1_800
// Sostituzione d'emergenza quando il renderer uscente non ha MAI raggiunto
// `isReady()` (es. Vector Morph respinto dal controllo qualità, mai mostrato
// nulla oltre il proprio raster di sfondo grezzo): niente da preservare col
// crossfade lungo, che lasciava "solo il raster" visibile fino a
// SWITCH_DURATION_MS/CONTAMINATION_DURATION_MS — notato ogni tanto dal Capo
// Supremo (2026-09-22). Ancora un breve dissolvi, non un taglio secco.
const FAILED_BEFORE_READY_SWITCH_DURATION_MS = 250
const SWITCH_TIMEOUT_MS = 15_000
// **Varco Percettivo** — nome condiviso con la Direzione VJ (Capo Supremo
// del Visual) per questa composizione di flash + strisce glitch + mix
// passthrough FilterPsiche/Psycho2D: un breve "sipario sensoriale" che
// segnala e maschera un momento in cui la visuale reale sta per
// interrompersi (carico GPU da denoising, e — da PIANO-039bis, vedi
// `brainController.ts` — anche l'inizio del moto di coscienza, che
// congela la timeline della storia allo stesso modo). Stesso segnale
// (`visualPressurePulseUntil`/`setResourcePressure`), trigger diversi:
// non è un effetto nuovo per ogni occasione, è un unico linguaggio
// riusato ovunque la continuità visiva stia per rompersi.
// Il controller può armare `resourcePressure` prima del carico noto e ora
// interroga `isResourcePressureReady`: la GPU non parte finché FilterPsiche
// non è completamente dentro il Varco. Gli stalli imprevedibili restano
// coperti dal medesimo segnale reattivo. Non è reattività musicale (Check
// Silenzio): nasce soltanto da pressione GPU, mai dall'audio.
// Rinforzato su richiesta esplicita del Capo Supremo ("Glitch+Flash più
// evidenti", 2026-08-25): il mascheramento precedente restava troppo
// discreto per coprire davvero il momento del carico, anche con il
// semaforo proattivo che lo arma in anticipo.
//
// AGGIORNAMENTO (brief del braccio destro, punto 3): quel rinforzo resta
// valido per uno stallo GPU reale in qualunque regime — non è in
// contraddizione. Ma nel RESPIRO PROFONDO il flash pieno leggerebbe come un
// nuovo scatto di attenzione dentro una fase che deve restare bassa e
// aperta (Check Silenzio): lì il flash va a zero, resta solo il glitch a
// intensità minima — sufficiente a non far leggere il taglio tecnico come
// un blocco, senza produrre un accento visivo che il respiro non deve
// avere. Fuori dal respiro stabile nessun cambiamento: intensità piena
// come sempre.
//
// AGGIORNAMENTO (disp. Capo Supremo 2026-10-07): le due FASI BASSE —
// `decompression` e `respiro-profondo` — condividono il colore del Varco,
// più scuro delle altre fasi. Sono già accoppiate in questo stesso file per
// il passthrough (`regimeAllowsPsycho2d`, `regimeAllowsPrint2d`): stesso
// accoppiamento, nessun criterio nuovo. Tre conseguenze:
//   - tinte del glitch dal set scuro per entrambe, abbassate più vicino al
//     nero mantenendo la tinta organica riconoscibile;
//   - scurimento pre-Varco PIÙ profondo (non meno): è un velo che toglie
//     luce, l'opposto del flash, e veniva erroneamente moltiplicato per il
//     moltiplicatore del flash — nel respiro profondo (flash 0) risultava
//     quindi spento del tutto, cioè il Varco era meno scuro proprio dove
//     deve esserlo di più. Ora ha un proprio moltiplicatore;
//   - nella decompressione il flash scende ma NON si azzera: è un passaggio,
//     non una stasi, e il Varco deve ancora mascherare lo stallo.
// Scurimento pre-Varco (Capo Supremo, in collaudo 2026-09-17: "prima lag,
// poi entra il Varco" — il sipario flash+glitch può arrivare a schermo in
// ritardo rispetto allo stallo che deve coprire). Stessa causa d'armo
// (`setResourcePressure`), fase aggiuntiva PRIMA del flash: uno scurimento
// morbido che parte nell'istante stesso in cui il segnale GPU si arma, così
// la prima cosa visibile a schermo quando lo stallo comincia è già
// un'intenzione visiva (scurirsi), non il fotogramma congelato a nudo.
// Breve apposta: deve solo anticipare il flash, non sostituire la sua
// funzione di mascheramento.
const PRESSURE_DARKEN_MS = 140
const PRESSURE_DARKEN_PEAK_OPACITY = 0.55
const PRESSURE_FLASH_ATTACK_MS = 32
const PRESSURE_FLASH_DECAY_MS = 220
const PRESSURE_FLASH_PEAK_OPACITY = 0.85
const RESPIRO_PROFONDO_FLASH_MULTIPLIER = 0
// Collaudo Visual 2026-08-31: le slice di glitch al 25% con tinte sature
// (cyan/magenta/giallo) restano chiare e brevi, ma la disposizione è "scuro
// predominante". Moltiplicatore abbassato E tinte sostituite con toni
// organici scuri (`PRESSURE_GLITCH_TINTS_DARK`, sotto).
const RESPIRO_PROFONDO_GLITCH_MULTIPLIER = 0.1
// Scurimento più profondo nelle fasi basse (disp. Capo Supremo 2026-10-07:
// "se siamo in decompressione e respiro profondo il Varco deve avere colori
// più scuri"). Lo scurimento è l'OPPOSTO del flash — un velo che toglie
// luce, non un accento che la aggiunge — e finora veniva moltiplicato per
// `flash`: in `respiro-profondo`, dove `flash` è 0, il velo risultava
// completamente spento, cioè il Varco era meno scuro proprio nella fase che
// deve esserlo di più. Separato dal flash e portato oltre 1 nelle due fasi
// basse. Il flash resta a 0 nel respiro profondo come prima.
const LOW_PHASE_DARKEN_MULTIPLIER = 1.35
// `decompression` è trattata come `respiro-profondo` per il colore del
// Varco: le due fasi basse sono già accoppiate in questo stesso file per il
// passthrough Psycho2D/Print2D (`regimeAllowsPsycho2d`,
// `regimeAllowsPrint2d`) — stesso accoppiamento, nessun criterio nuovo.
// Nella decompressione il flash NON va a zero: è un passaggio, non una
// stasi, e il Varco deve ancora mascherare lo stallo. Scende soltanto.
const DECOMPRESSION_FLASH_MULTIPLIER = 0.35
const DECOMPRESSION_GLITCH_MULTIPLIER = 0.45
function isLowPhaseRegime(regime: BrainBioRegime | undefined): boolean {
  return regime === 'decompression' || regime === 'respiro-profondo'
}
function pressureFlashRegimeMultipliers(
  regime: BrainBioRegime | undefined,
): { flash: number; glitch: number; darken: number } {
  if (regime === 'respiro-profondo') {
    return {
      flash: RESPIRO_PROFONDO_FLASH_MULTIPLIER,
      glitch: RESPIRO_PROFONDO_GLITCH_MULTIPLIER,
      darken: LOW_PHASE_DARKEN_MULTIPLIER,
    }
  }
  if (regime === 'decompression') {
    return {
      flash: DECOMPRESSION_FLASH_MULTIPLIER,
      glitch: DECOMPRESSION_GLITCH_MULTIPLIER,
      darken: LOW_PHASE_DARKEN_MULTIPLIER,
    }
  }
  return { flash: 1, glitch: 1, darken: 1 }
}
const PRESSURE_GLITCH_SLICE_COUNT = 7
const PRESSURE_GLITCH_MAX_OFFSET_PX = 26
const PRESSURE_GLITCH_PEAK_OPACITY = 0.7
const PRESSURE_GLITCH_TINTS = [
  'rgba(70,225,255,0.75)',
  'rgba(255,70,195,0.72)',
  'rgba(255,225,70,0.6)',
] as const
// Respiro Profondo: toni organici scuri (petrolio, viola ematico, ruggine
// annerita) al posto delle tinte sature — "scuro predominante" anche nel
// Varco (collaudo Visual 2026-08-31).
// Abbassate ulteriormente (disp. Capo Supremo 2026-10-07, "colori più
// scuri"): stesse tre famiglie organiche — petrolio, viola ematico, ruggine
// annerita — portate più vicine al nero mantenendo la tinta riconoscibile,
// non desaturate a grigio.
const PRESSURE_GLITCH_TINTS_DARK = [
  'rgba(12,24,27,0.62)',
  'rgba(28,14,24,0.58)',
  'rgba(30,19,11,0.52)',
] as const

// Glitch "tipo Max Headroom" nel Varco (richiesta del Capo Supremo
// 2026-11-10: "i glitch tipo max headroom, introducili e mettili nei glitch
// sulle storie"). Non è un meccanismo nuovo: vive dentro lo stesso inviluppo
// del Varco (stesso armo, stessa opacità, stessi moltiplicatori di regime),
// ne cambia solo la grammatica. Tre ingredienti del linguaggio Max Headroom:
//   - STUTTER: bande orizzontali del fotogramma congelato strappate di lato,
//     ridisegnate a scatti (passo fisso) e tenute ferme fra uno scatto e
//     l'altro — il "fotogramma che si ripete", non un tremolio continuo;
//   - frangia RGB ciano/magenta ai lati di ogni banda strappata;
//   - scanline statiche e strisce a righe al neon (le linee colorate dello
//     sfondo Max Headroom) al posto delle strisce a tinta piatta.
// Check Camera: solo bande locali, mai il quadro intero. Check Silenzio:
// come tutto il Varco nasce da pressione GPU/moto di coscienza, mai
// dall'audio. Check Costo: un solo drawImage del fotogramma all'armo, poi al
// massimo 5 bande (3 in low power) a 12 fps (8 in low power), e solo mentre
// il Varco è visibile.
// Collaudo del Capo Supremo 2026-11-11: «si vede poco». Causa: il glitch
// seguiva l'inviluppo del flash (~250 ms, coperto in gran parte dal flash
// bianco). Ora, chiuso il flash, il glitch resta pieno per
// `HEADROOM_TAIL_HOLD_MS` e poi cala in `HEADROOM_TAIL_DECAY_MS`; bande più
// numerose, più alte e più spostate, scanline più marcate.
const HEADROOM_SNAPSHOT_MAX_WIDTH = 480
const HEADROOM_TEAR_BANDS = 8
const HEADROOM_TEAR_BANDS_LOW_POWER = 4
const HEADROOM_STEP_MS = 1_000 / 12
const HEADROOM_STEP_MS_LOW_POWER = 1_000 / 8
// Spostamento massimo di una banda, in frazione della larghezza.
const HEADROOM_TEAR_MAX_SHIFT = 0.22
const HEADROOM_BAND_HEIGHT_RANGE = [0.04, 0.14] as const
const HEADROOM_FRINGE_PX = 6
const HEADROOM_FRINGE_ALPHA = 0.85
const HEADROOM_TEAR_PEAK_OPACITY = 1
const HEADROOM_SCANLINE_PEAK_OPACITY = 0.8
const HEADROOM_TAIL_HOLD_MS = 450
const HEADROOM_TAIL_DECAY_MS = 350
const HEADROOM_NEON_LINES =
  'repeating-linear-gradient(90deg, rgba(255,255,255,0.38) 0 2px, rgba(0,0,0,0) 2px 9px)'

function glitchTintFor(regime: BrainBioRegime | undefined, index: number): string {
  const set = isLowPhaseRegime(regime) ? PRESSURE_GLITCH_TINTS_DARK : PRESSURE_GLITCH_TINTS
  return set[index % set.length]
}

type RendererLayer = {
  id: BrainRendererId
  root: HTMLDivElement
  controller: BrainSceneRendererController
  requestedAt: number
}

function clamp(value: number): number {
  return Math.max(0, Math.min(1, value))
}

function smootherstep(value: number): number {
  const x = clamp(value)
  return x * x * x * (x * (x * 6 - 15) + 10)
}

// --- CONTAMINATION — Transition System, Slice 01 (brief Visual definitivo
// "Slice 01", via libera Consigliere 2026-09-09) -------------------------
//
// Morph -> Morph SULLA STESSA IMMAGINE non e' un crossfade simmetrico.
// L'ingresso di B precede l'uscita di A; nella fascia centrale entrambi
// restano alti (la somma delle opacita' supera 1) e la stessa figura mostra
// insieme le due grammatiche. Solo host: nessuno stato ereditato, nessun
// framebuffer, nessun compositing nuovo (brief §12/§13). Ambito ristretto a
// questo solo caso (brief §25): image->image, cambio raster, INHERITANCE ecc.
// restano fuori.
const CONTAMINATION_DURATION_MS = 3_400
// Tetto di opacita' in coesistenza: mentre convivono, nessuno dei due copre
// del tutto l'altro, cosi' la fascia ibrida resta leggibile (brief §17).
const CONTAMINATION_COEXIST_CAP = 0.82
// Blend del SOLO layer entrante durante la coesistenza; 'normal' fuori. Stesso
// meccanismo CSS gia' usato per denoisingPsycho2d ('lighten') e per la
// Riattivazione ('lighter') — non e' compositing nuovo ai sensi del §13.
const CONTAMINATION_COEXIST_BLEND = 'overlay'
// Coppie (from->to) per cui la contaminazione risulta percettivamente sporca:
// tornano al crossfade simmetrico. VUOTO: si popola SOLO al collaudo — il §24
// dice che la contaminazione non si forza dove sporca, non che si escluda per
// prudenza.
const CONTAMINATION_EXCLUDED_PAIRS = new Set<string>([])

/** Inviluppo asimmetrico della Slice 01. `t` in [0,1].
 *  - `inOpacity`: ingresso anticipato di B (sale entro ~il 40% della
 *    transizione, poi resta alto);
 *  - `outOpacity`: uscita ritardata di A (piena fino a ~meta', poi cede);
 *  - nel centro entrambe alte (somma > 1) = coesistenza; li' un tetto morbido
 *    tiene i due sotto 1 senza produrre scatti ai bordi della fascia.
 */
function contaminationEnvelope(t: number, cap: number): {
  inOpacity: number; outOpacity: number; coexisting: boolean
} {
  const x = clamp(t)
  const rawIn = smootherstep(x / 0.4)
  const rawOut = 1 - smootherstep((x - 0.5) / 0.5)
  // 0 ai bordi, ~1 nel centro: quanto la coesistenza e' piena.
  const central = smootherstep(rawIn) * smootherstep(rawOut)
  const blendCap = (raw: number) => raw * (1 - central) + Math.min(raw, cap) * central
  return {
    inOpacity: blendCap(rawIn),
    outOpacity: blendCap(rawOut),
    coexisting: central > 0.25,
  }
}

export function createBrainRendererHost(
  container: HTMLElement,
  registry: BrainRendererRegistry,
  pluginContext: Omit<BrainRendererPluginContext, 'container'>,
  getRendererId: (settings: AppSettings, now: number) => BrainRendererId,
  initialRendererId: BrainRendererId,
  getBoostHint?: () => boolean,
  onRendererFailed?: (id: BrainRendererId, settings: AppSettings, now: number) => void,
  // PIANO-040 (brief §4/§17.1): regime bio-percettivo corrente — usato solo
  // per scegliere la rete di sicurezza (sotto). Opzionale, retrocompatibile:
  // senza di esso il comportamento resta quello di sempre (`print2d` durante
  // la Riattivazione).
  getBioRegime?: () => BrainBioRegime,
  // Rete di sicurezza al failure di un renderer: elenco dei renderer eleggibili
  // per lo stato/regime corrente (di norma `BrainRendererSelector.eligibleRenderers`).
  // Se presente, il sostituto e' scelto a caso qui dentro invece di essere
  // fissato su FilterPsiche. Opzionale, retrocompatibile.
  getEligibleRenderers?: () => BrainRendererId[],
): BrainSceneRendererController {
  const root = document.createElement('div')
  Object.assign(root.style, {
    position: 'absolute',
    inset: '0',
    overflow: 'hidden',
    pointerEvents: 'none',
    contain: 'layout style paint',
  })
  container.appendChild(root)

  let destroyed = false
  let morphPattern: BrainFrameMorphPattern = 'marea'
  let resourcePressure = false
  let offlineHold = false
  let transitionProgress = 1
  let transitionRole: 'enter' | 'exit' = 'enter'
  let switchStartedAt: number | null = null
  // CONTAMINATION: il blend del layer entrante si accende/spegne una sola
  // volta per fascia, non ad ogni frame.
  let contaminationBlendOn = false
  let latestPerception: BrainBioPerceptionState | null = null
  const retryRendererAfter = new Map<BrainRendererId, number>()

  let pressureFlashOverlay: HTMLDivElement | null = null
  let pressureFlashStartedAt: number | null = null
  // `setResourcePressure` non riceve il tempo di `update()`: il fronte di
  // salita si registra qui e l'orologio del flash parte al successivo
  // `update()`, restando nello stesso dominio temporale di `time` (RAF).
  let pressureFlashArmed = false
  const ensurePressureFlashOverlay = (): HTMLDivElement => {
    if (!pressureFlashOverlay) {
      pressureFlashOverlay = document.createElement('div')
      pressureFlashOverlay.dataset.brainPressureFlash = 'true'
      Object.assign(pressureFlashOverlay.style, {
        position: 'absolute',
        inset: '0',
        opacity: '0',
        pointerEvents: 'none',
        backgroundColor: '#ffffff',
        mixBlendMode: 'screen',
        zIndex: '3',
      })
      root.appendChild(pressureFlashOverlay)
    }
    return pressureFlashOverlay
  }

  let pressureDarkenOverlay: HTMLDivElement | null = null
  const ensurePressureDarkenOverlay = (): HTMLDivElement => {
    if (!pressureDarkenOverlay) {
      pressureDarkenOverlay = document.createElement('div')
      pressureDarkenOverlay.dataset.brainPressureDarken = 'true'
      Object.assign(pressureDarkenOverlay.style, {
        position: 'absolute',
        inset: '0',
        opacity: '0',
        pointerEvents: 'none',
        backgroundColor: '#000000',
        mixBlendMode: 'multiply',
        zIndex: '3',
      })
      root.appendChild(pressureDarkenOverlay)
    }
    return pressureDarkenOverlay
  }

  // Poche strisce sottili, sfalsate orizzontalmente e tinte in ciano/
  // magenta (stessa frangia cromatica già usata altrove nel codebase per i
  // glitch) sopra il renderer bloccato: costo nullo per frame, sono
  // elementi CSS statici ristilizzati solo al momento dell'armo (non ad
  // ogni frame), l'opacità segue lo stesso inviluppo del flash.
  let pressureGlitchSlices: HTMLDivElement[] = []
  // Offset di base e velocità di deriva per striscia, fissati all'armo:
  // il jitter per-frame (sotto, nello stesso punto che già aggiorna
  // l'opacità) oscilla ATTORNO a questi valori, non li rimpiazza — così
  // ogni comparsa ha una propria "corsa" ma resta stabile fra un frame e
  // l'altro, non un tremolio casuale ad ogni tick.
  let pressureGlitchBaseOffsets: number[] = []
  let pressureGlitchDriftSpeeds: number[] = []
  const armPressureGlitchSlices = (): void => {
    if (pressureGlitchSlices.length === 0) {
      pressureGlitchSlices = Array.from({ length: PRESSURE_GLITCH_SLICE_COUNT }, () => {
        const slice = document.createElement('div')
        slice.dataset.brainPressureGlitchSlice = 'true'
        Object.assign(slice.style, {
          position: 'absolute',
          left: '0',
          right: '0',
          opacity: '0',
          pointerEvents: 'none',
          mixBlendMode: 'screen',
          zIndex: '3',
        })
        root.appendChild(slice)
        return slice
      })
    }
    pressureGlitchBaseOffsets = []
    pressureGlitchDriftSpeeds = []
    pressureGlitchSlices.forEach((slice, index) => {
      const top = 6 + Math.random() * 84
      const height = 2 + Math.random() * 5
      const offset = (Math.random() - 0.5) * 2 * PRESSURE_GLITCH_MAX_OFFSET_PX
      pressureGlitchBaseOffsets.push(offset)
      pressureGlitchDriftSpeeds.push(0.012 + Math.random() * 0.02)
      Object.assign(slice.style, {
        top: `${top.toFixed(1)}%`,
        height: `${height.toFixed(1)}%`,
        transform: `translateX(${offset.toFixed(1)}px)`,
        backgroundColor: glitchTintFor(getBioRegime?.(), index),
        backgroundImage: HEADROOM_NEON_LINES,
      })
    })
    armHeadroomTear()
  }

  // --- Max Headroom: scanline + stutter del fotogramma congelato ---------
  let headroomScanlines: HTMLDivElement | null = null
  let headroomCanvas: HTMLCanvasElement | null = null
  let headroomSnapshot: HTMLCanvasElement | null = null
  let headroomLastStep = -1
  const ensureHeadroomScanlines = (): HTMLDivElement => {
    if (!headroomScanlines) {
      headroomScanlines = document.createElement('div')
      headroomScanlines.dataset.brainPressureScanlines = 'true'
      Object.assign(headroomScanlines.style, {
        position: 'absolute',
        inset: '0',
        opacity: '0',
        pointerEvents: 'none',
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(0,0,0,0.7) 0 2px, rgba(0,0,0,0) 2px 4px)',
        mixBlendMode: 'multiply',
        zIndex: '3',
      })
      root.appendChild(headroomScanlines)
    }
    return headroomScanlines
  }
  // Fotografa il canvas più grande del renderer attivo, che durante il
  // Varco è fermo. Se non ce n'è uno leggibile (WebGL senza buffer
  // preservato, renderer solo SVG) restano scanline e strisce al neon.
  const armHeadroomTear = (): void => {
    ensureHeadroomScanlines()
    headroomLastStep = -1
    headroomSnapshot = null
    let source: HTMLCanvasElement | null = null
    active.root.querySelectorAll('canvas').forEach((candidate) => {
      if (candidate.width * candidate.height > (source ? source.width * source.height : 0)) {
        source = candidate
      }
    })
    const sourceCanvas = source as HTMLCanvasElement | null
    if (!sourceCanvas || sourceCanvas.width === 0 || sourceCanvas.height === 0) return
    const scale = Math.min(1, HEADROOM_SNAPSHOT_MAX_WIDTH / sourceCanvas.width)
    const width = Math.max(1, Math.round(sourceCanvas.width * scale))
    const height = Math.max(1, Math.round(sourceCanvas.height * scale))
    const snapshot = document.createElement('canvas')
    snapshot.width = width
    snapshot.height = height
    const snapshotContext = snapshot.getContext('2d')
    if (!snapshotContext) return
    try {
      snapshotContext.drawImage(sourceCanvas, 0, 0, width, height)
    } catch {
      return
    }
    headroomSnapshot = snapshot
    if (!headroomCanvas) {
      headroomCanvas = document.createElement('canvas')
      headroomCanvas.dataset.brainPressureHeadroom = 'true'
      Object.assign(headroomCanvas.style, {
        position: 'absolute',
        inset: '0',
        width: '100%',
        height: '100%',
        opacity: '0',
        pointerEvents: 'none',
        zIndex: '3',
      })
      root.appendChild(headroomCanvas)
    }
    headroomCanvas.width = width
    headroomCanvas.height = height
  }
  // Ridisegna le bande strappate solo al cambio di scatto: fra uno scatto e
  // l'altro il canvas resta identico (il fotogramma "che si ripete").
  const drawHeadroomTear = (
    elapsedMs: number,
    lowPower: boolean,
    regime: BrainBioRegime | undefined,
  ): void => {
    if (!headroomCanvas || !headroomSnapshot) return
    const step = Math.floor(elapsedMs / (lowPower ? HEADROOM_STEP_MS_LOW_POWER : HEADROOM_STEP_MS))
    if (step === headroomLastStep) return
    headroomLastStep = step
    const context = headroomCanvas.getContext('2d')
    if (!context) return
    const { width, height } = headroomCanvas
    context.clearRect(0, 0, width, height)
    const bands = lowPower ? HEADROOM_TEAR_BANDS_LOW_POWER : HEADROOM_TEAR_BANDS
    for (let index = 0; index < bands; index += 1) {
      const [minBand, maxBand] = HEADROOM_BAND_HEIGHT_RANGE
      const bandHeight = Math.max(2, Math.round(height * (minBand + Math.random() * (maxBand - minBand))))
      const y = Math.round(Math.random() * (height - bandHeight))
      const shift = Math.round((Math.random() - 0.5) * 2 * width * HEADROOM_TEAR_MAX_SHIFT)
      context.globalCompositeOperation = 'source-over'
      context.globalAlpha = 1
      context.drawImage(headroomSnapshot, 0, y, width, bandHeight, shift, y, width, bandHeight)
      context.globalCompositeOperation = 'screen'
      context.globalAlpha = HEADROOM_FRINGE_ALPHA
      context.fillStyle = glitchTintFor(regime, 0)
      context.fillRect(shift - HEADROOM_FRINGE_PX, y, HEADROOM_FRINGE_PX * 2, bandHeight)
      context.fillStyle = glitchTintFor(regime, 1)
      context.fillRect(shift + width - HEADROOM_FRINGE_PX, y, HEADROOM_FRINGE_PX * 2, bandHeight)
    }
    context.globalCompositeOperation = 'source-over'
    context.globalAlpha = 1
  }
  const hideHeadroom = (): void => {
    if (headroomScanlines) headroomScanlines.style.opacity = '0'
    if (headroomCanvas) headroomCanvas.style.opacity = '0'
  }

  const createLayer = (
    id: BrainRendererId,
    now: number,
    previousLayer?: RendererLayer | null,
  ): RendererLayer => {
    const plugin = registry.get(id) ?? registry.get('print2d')
    if (!plugin) throw new Error(`Renderer Brain non registrato: ${id}`)
    const layerRoot = document.createElement('div')
    Object.assign(layerRoot.style, {
      position: 'absolute',
      inset: '0',
      opacity: '1',
      pointerEvents: 'none',
      contain: 'layout style paint',
      zIndex: '1',
    })
    root.appendChild(layerRoot)
    // Material↔Dream (disposizione Vice Consigliere, brief bidirezionale
    // 2026-09-17): canale minimo, mediato dall'host, autorizzato solo per
    // questa coppia in entrambe le direzioni e solo sullo stesso raster (un
    // cambio di host, quindi di raster, distrugge sempre `active` prima —
    // vedi createBrainController). Nessun altro renderer legge o scrive
    // questo stato.
    const materialFieldHandoffPairs: ReadonlySet<string> = new Set([
      'material-morph->dream-segmentation',
      'dream-segmentation->material-morph',
    ])
    const materialFieldHandoff = previousLayer
      && materialFieldHandoffPairs.has(`${previousLayer.id}->${id}`)
      ? previousLayer.controller.exportHandoff?.() as
          BrainRendererPluginContext['materialFieldHandoff']
      : undefined
    const controller = plugin.create({
      ...pluginContext,
      container: layerRoot,
      materialFieldHandoff,
    })
    controller.setMorphPattern(morphPattern)
    controller.setResourcePressure(resourcePressure)
    if (latestPerception) controller.setPerception?.(latestPerception)
    controller.setTransition(transitionProgress, transitionRole)
    return { id: plugin.id, root: layerRoot, controller, requestedAt: now }
  }

  let active = createLayer(initialRendererId, performance.now())
  root.dataset.activeRenderer = active.id
  let incoming: RendererLayer | null = null
  // Costruiti solo alla prima vera pressione risorse, non a ogni cambio di
  // fotogramma: quasi sempre non serve (nessuna transizione lo richiede),
  // quindi non vale la pena pagarne il costo di creazione ogni volta.
  let denoisingFilterPsiche: RendererLayer | null = null
  const ensureDenoisingFilterPsiche = (now: number): RendererLayer => {
    if (!denoisingFilterPsiche) {
      denoisingFilterPsiche = createLayer('filter-psiche', now)
      denoisingFilterPsiche.root.dataset.brainDenoisingFilterPsiche = 'true'
      denoisingFilterPsiche.root.style.opacity = '0'
      denoisingFilterPsiche.root.style.zIndex = '2'
      denoisingFilterPsiche.controller.setResourcePressure(true)
    }
    return denoisingFilterPsiche
  }
  // Secondo strato, leggero quanto il primo (stessa risoluzione/fps ridotti
  // del passthrough): sovrapposto in 'lighten' a FilterPsiche per dare il
  // "mix" di movimento richiesto durante il denoising, senza sostituirlo —
  // resta un accento (opacità ridotta rispetto al primo), non un secondo
  // renderer a pieno carico.
  let denoisingPsycho2d: RendererLayer | null = null
  const ensureDenoisingPsycho2d = (now: number): RendererLayer => {
    if (!denoisingPsycho2d) {
      denoisingPsycho2d = createLayer('psycho2d', now)
      denoisingPsycho2d.root.dataset.brainDenoisingPsycho2d = 'true'
      denoisingPsycho2d.root.style.opacity = '0'
      denoisingPsycho2d.root.style.zIndex = '2'
      denoisingPsycho2d.root.style.mixBlendMode = 'lighten'
      denoisingPsycho2d.controller.setResourcePressure(true)
    }
    return denoisingPsycho2d
  }
  const DENOISING_MIX_OPACITY_FACTOR = 0.6
  let passthroughState: 'idle' | 'entering' | 'active' | 'exiting' = 'idle'
  let passthroughStartedAt = 0
  let passthroughStartOpacity = 0
  let passthroughOpacity = 0
  let lastPassthroughPluginUpdateAt = Number.NEGATIVE_INFINITY

  const destroyLayer = (layer: RendererLayer | null): void => {
    if (!layer) return
    layer.controller.destroy()
    layer.root.remove()
  }

  const requestRenderer = (id: BrainRendererId, now: number): void => {
    if (id === active.id) {
      if (incoming) {
        destroyLayer(incoming)
        incoming = null
        switchStartedAt = null
        contaminationBlendOn = false
        active.root.style.opacity = '1'
      }
      return
    }
    if (now < (retryRendererAfter.get(id) ?? 0)) return
    if (incoming?.id === id) return
    destroyLayer(incoming)
    incoming = null
    switchStartedAt = null
    contaminationBlendOn = false
    try {
      incoming = createLayer(id, now, active)
      incoming.root.style.opacity = '0'
      brainLog('render', 'cambio renderer Brain preparato', {
        from: active.id,
        to: incoming.id,
      })
    } catch (error) {
      brainWarn('render', 'renderer Brain non creato; mantengo quello attivo', {
        requested: id,
        active: active.id,
        error,
      })
    }
  }

  return {
    element: root,
    isReady: () => active.controller.isReady?.() !== false,
    setOpacity(opacity) {
      root.style.opacity = String(clamp(opacity))
    },
    getMorphShapes(): BrainMorphShape[] {
      return active.controller.getMorphShapes()
    },
    setMorphPattern(pattern) {
      morphPattern = pattern
      active.controller.setMorphPattern(pattern)
      incoming?.controller.setMorphPattern(pattern)
      denoisingFilterPsiche?.controller.setMorphPattern(pattern)
      denoisingPsycho2d?.controller.setMorphPattern(pattern)
    },
    setResourcePressure(activePressure) {
      if (resourcePressure === activePressure) return
      resourcePressure = activePressure
      if (activePressure) {
        ensurePressureDarkenOverlay()
        ensurePressureFlashOverlay()
        armPressureGlitchSlices()
        pressureFlashArmed = true
      }
      active.controller.setResourcePressure(activePressure)
      incoming?.controller.setResourcePressure(activePressure)
    },
    isResourcePressureReady() {
      return resourcePressure && passthroughState === 'active'
    },
    setPerception(state) {
      latestPerception = state
      active.controller.setPerception?.(state)
      incoming?.controller.setPerception?.(state)
      denoisingFilterPsiche?.controller.setPerception?.(state)
      denoisingPsycho2d?.controller.setPerception?.(state)
    },
    setOfflineHold(activeHold) {
      if (offlineHold === activeHold) return
      offlineHold = activeHold
      root.dataset.brainOfflineHold = activeHold ? 'active' : 'idle'
    },
    setTransition(progress, role, counterpartShapes) {
      transitionProgress = clamp(progress)
      transitionRole = role
      denoisingFilterPsiche?.controller.setTransition(progress, role, counterpartShapes)
      denoisingPsycho2d?.controller.setTransition(progress, role, counterpartShapes)
      active.controller.setTransition(progress, role, counterpartShapes)
      incoming?.controller.setTransition(progress, role, counterpartShapes)
    },
    update(
      bands: BandEnergies,
      settings: AppSettings,
      time: number,
      rhythm?: BrainRhythmState,
      movingAverages?: BandEnergies,
      flash?: BrainFlashState,
    ) {
      if (destroyed) return
      if (pressureFlashArmed) {
        pressureFlashArmed = false
        pressureFlashStartedAt = time
      }
      // La preparazione del passthrough (createImageBitmap + trasformazione
      // pixel per pixel, tre varianti) può richiedere anche 1-2s — durante
      // quell'attesa il fotogramma bloccato del renderer attivo restava
      // visibile ben oltre il breve flash pensato per coprire un cambio
      // istantaneo (segnalato dal Capo Supremo). Il flash ora resta al
      // picco finché il passthrough non è davvero pronto, invece di
      // spegnersi dopo un tempo fisso troppo corto per l'attesa reale — non
      // costa nulla in più: usa lo stesso `ensureDenoisingFilterPsiche` già
      // chiamato subito sotto, solo spostato prima.
      const passthrough = resourcePressure && BRAIN_CONFIG.lightweightDenoisingRender
        ? ensureDenoisingFilterPsiche(time)
        : null
      const passthroughReady = passthrough !== null && passthrough.controller.isReady?.() !== false
      if (pressureFlashStartedAt !== null) {
        const elapsed = time - pressureFlashStartedAt
        if (elapsed < PRESSURE_DARKEN_MS) {
          // Fase di scurimento: parte nell'istante stesso dell'armo, prima
          // ancora che il flash/glitch abbiano un motivo per accendersi
          // (passthrough non ancora richiesto). Triangolare e breve: sale e
          // ridiscende dentro la sua stessa finestra, cede il posto al flash
          // che segue subito dopo.
          const half = PRESSURE_DARKEN_MS / 2
          const darkenIntensity = elapsed < half
            ? elapsed / half
            : 1 - (elapsed - half) / half
          const regimeMultipliers = pressureFlashRegimeMultipliers(getBioRegime?.())
          if (pressureDarkenOverlay) {
            pressureDarkenOverlay.style.opacity = String(clamp(
              clamp(darkenIntensity) * PRESSURE_DARKEN_PEAK_OPACITY * regimeMultipliers.darken,
            ))
          }
        } else {
          const flashElapsed = elapsed - PRESSURE_DARKEN_MS
          const totalMs = PRESSURE_FLASH_ATTACK_MS + PRESSURE_FLASH_DECAY_MS
          const holding = resourcePressure && !passthroughReady
          if (pressureDarkenOverlay) pressureDarkenOverlay.style.opacity = '0'
          // Il flash si chiude a `totalMs` come prima; il glitch (strisce e
          // Max Headroom) resta pieno ancora `HEADROOM_TAIL_HOLD_MS` e poi
          // cala in `HEADROOM_TAIL_DECAY_MS` (collaudo 2026-11-11).
          const glitchEndMs = totalMs + HEADROOM_TAIL_HOLD_MS + HEADROOM_TAIL_DECAY_MS
          if (!holding && flashElapsed >= glitchEndMs) {
            pressureFlashStartedAt = null
            if (pressureFlashOverlay) pressureFlashOverlay.style.opacity = '0'
            pressureGlitchSlices.forEach((slice) => { slice.style.opacity = '0' })
            hideHeadroom()
          } else {
            const flashIntensity = flashElapsed < PRESSURE_FLASH_ATTACK_MS
              ? flashElapsed / PRESSURE_FLASH_ATTACK_MS
              : holding
                ? 1
                : 1 - (flashElapsed - PRESSURE_FLASH_ATTACK_MS) / PRESSURE_FLASH_DECAY_MS
            const glitchIntensity = flashElapsed < PRESSURE_FLASH_ATTACK_MS
              ? flashElapsed / PRESSURE_FLASH_ATTACK_MS
              : holding || flashElapsed < totalMs + HEADROOM_TAIL_HOLD_MS
                ? 1
                : 1 - (flashElapsed - totalMs - HEADROOM_TAIL_HOLD_MS) / HEADROOM_TAIL_DECAY_MS
            const clamped = clamp(glitchIntensity)
            const regimeMultipliers = pressureFlashRegimeMultipliers(getBioRegime?.())
            if (pressureFlashOverlay) {
              pressureFlashOverlay.style.opacity =
                String(clamp(flashIntensity) * PRESSURE_FLASH_PEAK_OPACITY * regimeMultipliers.flash)
            }
            const glitchRegime = getBioRegime?.()
            const lowPower = settings.lowPowerMode === true
            // Max Headroom: la deriva delle strisce avanza a scatti (stesso
            // passo dello stutter), non in modo continuo.
            const stepMs = lowPower ? HEADROOM_STEP_MS_LOW_POWER : HEADROOM_STEP_MS
            const steppedElapsed = Math.floor(flashElapsed / stepMs) * stepMs
            pressureGlitchSlices.forEach((slice, index) => {
              slice.style.opacity =
                String(clamped * PRESSURE_GLITCH_PEAK_OPACITY * regimeMultipliers.glitch)
              slice.style.backgroundColor = glitchTintFor(glitchRegime, index)
              const base = pressureGlitchBaseOffsets[index] ?? 0
              const speed = pressureGlitchDriftSpeeds[index] ?? 0.016
              const jitter = Math.sin(steppedElapsed * speed + index * 2.4) * PRESSURE_GLITCH_MAX_OFFSET_PX * 0.6
              slice.style.transform = `translateX(${(base + jitter).toFixed(1)}px)`
            })
            const headroomOpacity = clamped * regimeMultipliers.glitch
            if (headroomScanlines) {
              headroomScanlines.style.opacity =
                String(headroomOpacity * HEADROOM_SCANLINE_PEAK_OPACITY)
            }
            if (headroomCanvas) {
              headroomCanvas.style.opacity = headroomSnapshot
                ? String(headroomOpacity * HEADROOM_TEAR_PEAK_OPACITY)
                : '0'
            }
            drawHeadroomTear(flashElapsed, lowPower, glitchRegime)
          }
        }
      }
      if (passthrough) {
        const bioRegime = getBioRegime?.()
        const regimeAllowsPsycho2d = bioRegime !== 'decompression' && bioRegime !== 'respiro-profondo'
        const mix = regimeAllowsPsycho2d ? ensureDenoisingPsycho2d(time) : null
        if (!regimeAllowsPsycho2d && denoisingPsycho2d) {
          denoisingPsycho2d.root.style.opacity = '0'
        }
        if (passthroughReady) {
          if (passthroughState === 'idle' || passthroughState === 'exiting') {
            passthroughState = 'entering'
            passthroughStartedAt = time
            passthroughStartOpacity = passthroughOpacity
            root.dataset.brainDenoisingFilterPsiche = 'entering'
            brainLog('render', 'denoising-filter-psiche: active', {
              renderer: active.id,
            })
          }
          const progress = smootherstep(
            (time - passthroughStartedAt) /
              BRAIN_CONFIG.denoisingPassthroughCrossfadeMs,
          )
          passthroughOpacity = passthroughStartOpacity +
            (1 - passthroughStartOpacity) * progress
          passthrough.root.style.opacity = String(passthroughOpacity)
          passthrough.controller.update(
            bands,
            settings,
            time,
            rhythm,
            movingAverages,
            flash,
          )
          // Psycho2D si aggiunge solo quando è pronto (createImageBitmap
          // può richiedere qualche frame in più della prima volta): finché
          // non lo è resta a opacità 0, senza bloccare FilterPsiche.
          if (mix) {
            const mixReady = mix.controller.isReady?.() !== false
            mix.root.style.opacity = mixReady
              ? String(passthroughOpacity * DENOISING_MIX_OPACITY_FACTOR)
              : '0'
            mix.controller.update(bands, settings, time, rhythm, movingAverages, flash)
          }
          const pluginFrameInterval = settings.lowPowerMode
            ? 1_000 / BRAIN_CONFIG.lowPowerDenoisingPassthroughPluginFps
            : 1_000 / BRAIN_CONFIG.denoisingPassthroughPluginFps
          if (
            (passthroughState === 'entering' || passthroughState === 'active') &&
            time - lastPassthroughPluginUpdateAt >= pluginFrameInterval
          ) {
            lastPassthroughPluginUpdateAt = time
            active.controller.update(bands, settings, time, rhythm, movingAverages, flash)
          }
          if (progress >= 1) {
            passthroughState = 'active'
            root.dataset.brainDenoisingFilterPsiche = 'active'
          }
          return
        }
      }

      if (passthroughState === 'entering' || passthroughState === 'active') {
        passthroughState = 'exiting'
        passthroughStartedAt = time
        passthroughStartOpacity = passthroughOpacity
        root.dataset.brainDenoisingFilterPsiche = 'exiting'
      }
      if (passthroughState === 'exiting' && denoisingFilterPsiche) {
        const progress = smootherstep(
          (time - passthroughStartedAt) /
            BRAIN_CONFIG.denoisingPassthroughCrossfadeMs,
        )
        passthroughOpacity = passthroughStartOpacity * (1 - progress)
        denoisingFilterPsiche.root.style.opacity = String(passthroughOpacity)
        denoisingFilterPsiche.controller.update(
          bands,
          settings,
          time,
          rhythm,
          movingAverages,
          flash,
        )
        if (denoisingPsycho2d) {
          const bioRegime = getBioRegime?.()
          const regimeAllowsPsycho2d = bioRegime !== 'decompression' && bioRegime !== 'respiro-profondo'
          denoisingPsycho2d.root.style.opacity = regimeAllowsPsycho2d
            ? String(passthroughOpacity * DENOISING_MIX_OPACITY_FACTOR)
            : '0'
          if (regimeAllowsPsycho2d) {
            denoisingPsycho2d.controller.update(
              bands,
              settings,
              time,
              rhythm,
              movingAverages,
              flash,
            )
          }
        }
        if (progress >= 1) {
          passthroughState = 'idle'
          passthroughOpacity = 0
          denoisingFilterPsiche.root.style.opacity = '0'
          if (denoisingPsycho2d) denoisingPsycho2d.root.style.opacity = '0'
          root.dataset.brainDenoisingFilterPsiche = 'idle'
          brainLog('render', 'denoising-filter-psiche: idle', {
            renderer: active.id,
          })
        }
      }

      const desired = getRendererId(settings, time)
      const frameTransitionComplete = transitionProgress >= 1 && transitionRole === 'enter'
      if (frameTransitionComplete && desired !== active.id) requestRenderer(desired, time)

      // Un fallimento del renderer ATTIVO (non solo di quello entrante,
      // già gestito sotto) non deve restare a schermo per l'intera durata
      // del fotogramma — es. Vector Morph quando la vettorializzazione
      // viene respinta dal controllo qualità mostra solo il raster di
      // sfondo finché nessuno lo nota. Il sostituto deve appartenere allo
      // stesso pool eleggibile del selettore; il vecchio Print2D/FilterPsiche
      // resta soltanto come fallback retrocompatibile quando quel pool non è
      // disponibile.
      //
      // PIANO-040 (brief §4/§6.1/§17.1): il regime vince sempre sull'evento
      // tecnico. In particolare Print2D resta ineleggibile in
      // `decompression`/`respiro-profondo`, anche durante la Riattivazione.
      const bioRegime = getBioRegime?.()
      const regimeAllowsPrint2d = bioRegime !== 'decompression' && bioRegime !== 'respiro-profondo'
      // Rete di sicurezza al failure: se l'host conosce i renderer eleggibili
      // per lo stato corrente (`getEligibleRenderers`, dal selettore), il
      // sostituto e' scelto A CASO fra quelli — escluso il renderer appena
      // fallito e quelli in cooldown (`retryRendererAfter`, stato gia'
      // esistente). Cosi' il fallback non converge sempre su FilterPsiche e
      // resta dentro whitelist/esclusioni di regime. Se il callback manca o
      // non restituisce nulla, si ricade sul comportamento storico
      // (`print2d` in Riattivazione fuori regime basso, altrimenti
      // `filter-psiche`).
      const eligibleFallback = (getEligibleRenderers?.() ?? []).filter(
        (id) => id !== active.id
          && time >= (retryRendererAfter.get(id) ?? 0)
          && registry.get(id) !== undefined,
      )
      const legacySafetyNetId: BrainRendererId =
        getBoostHint?.() === true && regimeAllowsPrint2d ? 'print2d' : 'filter-psiche'
      const safetyNetId: BrainRendererId = eligibleFallback.length > 0
        ? eligibleFallback[Math.floor(Math.random() * eligibleFallback.length)]
        : legacySafetyNetId
      if (active.controller.hasFailed?.() === true && active.id !== safetyNetId) {
        brainWarn('render', 'renderer Brain attivo fallito; passo alla rete di sicurezza', {
          active: active.id,
          safetyNet: safetyNetId,
        })
        retryRendererAfter.set(active.id, time + 30_000)
        requestRenderer(safetyNetId, time)
        // Fa avanzare subito il mazzo del selettore oltre l'entrata
        // fallita, invece di lasciare la rete di sicurezza in scena per
        // l'intera durata residua del fotogramma (segnalato dal
        // Capo Supremo: Print2D restava troppo a lungo durante la
        // Riattivazione a causa dei fallimenti ripetuti di Vector Morph).
        onRendererFailed?.(active.id, settings, time)
      }

      active.controller.update(bands, settings, time, rhythm, movingAverages, flash)
      incoming?.controller.update(bands, settings, time, rhythm, movingAverages, flash)
      if (!incoming) return

      if (incoming.controller.hasFailed?.() === true) {
        brainWarn('render', 'renderer Brain entrante fallito; cambio annullato', {
          active: active.id,
          incoming: incoming.id,
        })
        retryRendererAfter.set(incoming.id, time + 30_000)
        destroyLayer(incoming)
        incoming = null
        switchStartedAt = null
        contaminationBlendOn = false
        active.root.style.opacity = '1'
        return
      }
      const incomingReady = incoming.controller.isReady?.() !== false
      if (!incomingReady) {
        if (time - incoming.requestedAt >= SWITCH_TIMEOUT_MS) {
          brainWarn('render', 'timeout renderer Brain entrante; cambio annullato', {
            active: active.id,
            incoming: incoming.id,
          })
          retryRendererAfter.set(incoming.id, time + 10_000)
          destroyLayer(incoming)
          incoming = null
        }
        return
      }
      if (switchStartedAt === null) switchStartedAt = time
      const degraded = settings.lowPowerMode || resourcePressure || offlineHold
      // CONTAMINATION (Slice 01) sul cambio renderer a immagine invariata:
      // curve asimmetriche, ingresso prima dell'uscita, fascia ibrida al
      // centro. Fallback al crossfade simmetrico quando: la coppia e' esclusa
      // (brief §24); si e' degradati (low power / pressione / offline hold);
      // oppure il renderer uscente ha fallito il proprio QC (`hasFailed`) —
      // li' e' una sostituzione d'emergenza, deve essere rapida, non una
      // convivenza artistica.
      const pairKey = `${active.id}->${incoming.id}`
      const activeFailedBeforeReady = active.controller.hasFailed?.() === true
        && active.controller.isReady?.() === false
      const contaminate = !degraded
        && active.controller.hasFailed?.() !== true
        && !CONTAMINATION_EXCLUDED_PAIRS.has(pairKey)
      const duration = contaminate
        ? CONTAMINATION_DURATION_MS
        : activeFailedBeforeReady
          ? FAILED_BEFORE_READY_SWITCH_DURATION_MS
          : degraded ? SWITCH_DURATION_MS * 0.6 : SWITCH_DURATION_MS
      const t = (time - switchStartedAt) / duration
      if (contaminate) {
        const envelope = contaminationEnvelope(t, CONTAMINATION_COEXIST_CAP)
        active.root.style.opacity = String(envelope.outOpacity)
        incoming.root.style.opacity = String(envelope.inOpacity)
        if (envelope.coexisting !== contaminationBlendOn) {
          contaminationBlendOn = envelope.coexisting
          incoming.root.style.mixBlendMode = envelope.coexisting ? CONTAMINATION_COEXIST_BLEND : 'normal'
        }
        root.dataset.brainContamination = envelope.coexisting
          ? 'coexist'
          : clamp(t) < 0.5 ? 'enter' : 'cede'
      } else {
        const progress = smootherstep(t)
        active.root.style.opacity = String(1 - progress)
        incoming.root.style.opacity = String(progress)
      }
      if (t < 1) return

      const previous = active
      active = incoming
      root.dataset.activeRenderer = active.id
      incoming = null
      switchStartedAt = null
      contaminationBlendOn = false
      active.root.style.opacity = '1'
      active.root.style.mixBlendMode = 'normal'
      delete root.dataset.brainContamination
      destroyLayer(previous)
      brainLog('render', 'cambio renderer Brain completato', {
        active: active.id,
      })
    },
    destroy() {
      destroyed = true
      destroyLayer(incoming)
      destroyLayer(active)
      destroyLayer(denoisingFilterPsiche)
      destroyLayer(denoisingPsycho2d)
      pressureFlashOverlay = null
      pressureDarkenOverlay = null
      pressureGlitchSlices = []
      pressureGlitchBaseOffsets = []
      pressureGlitchDriftSpeeds = []
      headroomScanlines = null
      headroomCanvas = null
      headroomSnapshot = null
      incoming = null
      root.remove()
    },
  }
}
