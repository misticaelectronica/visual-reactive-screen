import { BRAIN_CONFIG } from '@shared/brain/brainConfig'
import type {
  BrainProduction,
  BrainStatus,
  DreamFrame,
  DreamStory,
  ImageRenderMode,
  PsychedelScene,
} from '@shared/brain/brainTypes'
import {
  REVISION_CYCLE_LAPS,
  REVISION_CYCLE_OLDER_STORY_IMAGE_COUNT,
  REVISION_CYCLE_RECENT_FULL_STORIES,
  RevisionSessionMemory,
  combineRevisionTag,
  computeRevisionLapDurationMs,
  deriveBioenergeticState,
  deriveOneiricPhase,
  selectRevisionStoryImages,
  type RevisionImageRenderMode,
} from '@shared/brain/dreamRevisionCycle'
import type {
  BandEnergies,
  ConsciousnessMotionCandidate,
  VisualStatePayload,
} from '@shared/types'
import {
  BrainAiClient,
  BrainAiInfrastructureError,
} from './brainAiClient'
import {
  CoscienzaOnirica,
  selectSessionSynthesisInterval,
  type DreamStoryMemory,
  type SessionMemo,
} from './coscienzaOnirica'
import {
  Psichedel,
  PsychedelInfrastructureError,
  type PsychedelRasterPreview,
} from './psichedel'
import {
  insertPhraseAtCursor,
  loadBrainPhrases,
  parseBrainPhrases,
  sampleBrainPhraseWindow,
  brainPhrasesBeforeCursor,
} from './brainPhrases'
import {
  createBrainSvgScene,
  type BrainMorphShape,
  type BrainSvgController,
} from './brainSvgScene'
import {
  buildPrint2dModeSequence,
  type BrainPrint2dMode,
} from './brainPrint2dCanvas'
import {
  planAnimatronix,
  applyNestedZoomTargets,
  type AnimatronixGrammar,
  type AnimatronixRegime,
} from './brainAnimatronix'
import {
  createAnimatronixStage,
  attachMorphFlows,
  prepareAnimatronixRaster,
  type AnimatronixRasterPrep,
} from './brainAnimatronixStage'
import {
  createStoryConstellationStage,
  prepareConstellationRaster,
  type ConstellationRaster,
} from './brainStoryConstellationStage'
import { pickAnimatedSvg } from './brainConstellationSvgNode'
import {
  DOMINA_CYCLE,
  DOMINA_DATE_OVERLAY_SUSPENDED,
  DOMINA_PASSAGE_PHASES,
  createDominaCycle,
  pickDominaPhotoTransitionMs,
  type DominaPhase,
} from './brainVarcoDominaCycle'

// Tempo dall'apertura del varco, sommando le fasi di viaggio già concluse.
function passageElapsedOf(phase: DominaPhase, elapsedInPhaseMs: number): number {
  let total = elapsedInPhaseMs
  for (const item of DOMINA_PASSAGE_PHASES) {
    if (item === phase) break
    total += DOMINA_CYCLE[item].durationMs ?? 0
  }
  return total
}
import {
  createDominaHud,
  createDominaPhotoLibrary,
  createDominaTrack,
  type DominaHud,
  type DominaTrack,
} from './brainVarcoDomina'
import { createDefaultBrainRendererRegistry } from './brainRendererRegistry'
import { createBrainRendererHost } from './brainRendererHost'
import { BrainOfflineGenerationWindow } from './brainOfflineWindow'
import { BrainRendererSelector } from './brainRendererSelector'
import type { BrainRendererImageSource } from './brainRendererPlugin'
import type { BrainRhythmState } from './brainRhythm'
import type {
  BrainBioPerceptionState,
  BrainBioRegime,
  BrainBioRegimeReason,
} from './brainBioPerception'
import {
  brainLog,
  brainWarn,
  subscribeBrainLog,
  type BrainLogEntry,
} from './brainLog'
import {
  brainPresetMotionTuning,
  calculateBrainFrameTiming,
  selectBrainFrameMorphPattern,
  selectBrainRecycledFrameIndex,
  shortenBrainFrameEntryTransition,
  type BrainFrameMorphPattern,
} from './brainFrameMotion'
import { reconcileBrainModelCache } from './brainModelCache'
import { BrainTranslator } from './brainTranslator'
import {
  getBrainRenderingConfig,
  loadBrainRenderingConfig,
  setBrainRevisionBoost,
} from './brainRenderingConfig'
import { brainPerformanceMetrics } from './brainPerformanceMetrics'
import {
  BrainThermalScheduler,
  type BrainThermalSchedulerEvent,
} from './brainThermalScheduler'
import {
  isCompleteBrainImageBuffer,
  shouldActivateProgressiveImageBuffer,
  shouldRetainImageModelBetweenStories,
} from './brainImageBuffer'
import {
  calculateNextStoryRefillWindowForMode,
} from './brainStoryCycleRefill'
import {
  createOriginMemoryDraft,
  createStoryMemoryDraft,
} from './brainConsciousnessMemory'
import { CoscienzaCore } from './coscienzaCore'
import { createBrainConsciousnessMotionLayer } from './brainConsciousnessMotion'
import { BrainVectorizer } from './brainVectorQuality'
import { BrainVectorSceneCache } from './brainVectorSceneCache'
import { rasterDominantColors } from './brainDmxRasterColors'
import { setBrainImageGenerationSettings } from './brainImageGeneration'

const SILENT_BANDS: BandEnergies = { low: 0, lowMid: 0, mid: 0, high: 0 }
// Luci DMX (PIANO-049): a ogni fotogramma, i colori dominanti del raster
// originale di Stable Diffusion, il più presente sulla prima luce. Brain
// manda solo colori e durata; nessun dettaglio DMX.
const BRAIN_DMX_TRANSITION_MS = 4000
const BRAIN_DMX_COLOR_COUNT = 4

function sendRasterColorsToLights(
  raster: Blob,
  onColors: (colors: string[]) => void,
  sendToLights: boolean,
): void {
  rasterDominantColors(raster, BRAIN_DMX_COLOR_COUNT)
    .then((colors) => {
      if (colors.length === 0) return
      onColors(colors)
      // In modalità «schermo» le luci seguono la cattura dello schermo.
      if (!sendToLights) return
      window.fxOutput?.sendDmxColors?.({
        producer: 'brain',
        colors,
        transitionMs: BRAIN_DMX_TRANSITION_MS,
      })
    })
    // Un raster illeggibile lascia le luci sul fotogramma precedente.
    .catch(() => undefined)
}
const RASTER_MONITOR_WIDTH = 'min(180px, 14vw, 12.5vh)'
const PROCESS_DATA_KEYS = [
  'phrases',
  'windowPhrases',
  'italian',
  'english',
  'title',
  'storyTitle',
  'synopsis',
  'description',
  'visualIntent',
  'intent',
  'prompt',
  'effectivePrompts',
  'imagePrompt',
  'translatedStory',
  'response',
  'frameTitle',
  'mode',
  'model',
  'steps',
  'attempt',
  'pct',
] as const

function buildDreamMemorySummary(story: BrainProduction['story']): string {
  return `${story.title}: ${story.synopsis}`.slice(0, 420)
}

/** Accumula, senza rinfrescare a ogni storia: la memoria lunga del sogno
 * deve restare a una scala nettamente più ampia della sovrapposizione fra
 * finestre consecutive (vedi brainConfig.ts:dreamMemoryBufferCapacity). */
function pushDreamMemoryEntry(buffer: string[], entry: string): void {
  buffer.push(entry)
  if (buffer.length > BRAIN_CONFIG.dreamMemoryBufferCapacity) {
    buffer.shift()
  }
}

/** Tre voci distribuite nel tempo (non le ultime tre): altrimenti il memo
 * ripete alla coscienza ciò che la finestra scorrevole le sta già dando. */
function sampleDistributedDreamMemo(buffer: readonly string[]): SessionMemo {
  const last = buffer.length - 1
  return [buffer[0], buffer[Math.floor(last / 2)], buffer[last]]
}

function compactProcessValue(value: unknown, depth = 0): string {
  if (value instanceof Error) return value.message
  if (typeof value === 'string') return value
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value)
  }
  if (Array.isArray(value)) {
    return value
      .slice(0, 8)
      .map((item, index) => {
        const rendered = compactProcessValue(item, depth + 1)
        return typeof item === 'object'
          ? `[${index + 1}] ${rendered}`
          : `• ${rendered}`
      })
      .join('\n')
  }
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>
    const preferred = PROCESS_DATA_KEYS.filter((key) => key in record)
    const keys = preferred.length > 0
      ? preferred
      : Object.keys(record).filter((key) => key !== 'stack').slice(0, 8)
    return keys
      .map((key) => {
        const rendered = compactProcessValue(record[key], depth + 1)
        return depth === 0
          ? `${key.toLocaleUpperCase()} > ${rendered}`
          : `${key}: ${rendered}`
      })
      .join('\n')
  }
  return value == null ? '' : String(value)
}

function processMonitorText(entry: BrainLogEntry): string {
  const data = compactProcessValue(entry.data).trim()
  return [
    entry.message.toLocaleUpperCase(),
    ...(data ? ['------------------------', data] : []),
  ]
    .join('\n')
    .slice(0, 2_400)
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value))
}

function smootherstep(value: number): number {
  const x = clamp01(value)
  return x * x * x * (x * (x * 6 - 15) + 10)
}

function transitionPatternRandom(
  frameIndex: number,
  beatIndex: number,
  rendererPass: number,
): () => number {
  const value = Math.abs(
    (frameIndex * 31 + beatIndex * 13 + rendererPass * 17 + 7) % 997,
  )
  return () => value / 997
}

export type BrainStoryCycleCompletion = {
  storyId: string
  brainDurationMs: number
  rendererPasses: number
}

export type BrainControllerOptions = {
  onStoryCycleComplete?: (completion: BrainStoryCycleCompletion) => void
  rhythmSource?: () => BrainRhythmState
  // PIANO-040: stato bio-percettivo, aggiornato lato Output a bassa frequenza
  // (brief §10/§17.3) — stesso pattern di `rhythmSource`, non un canale nuovo.
  bioPerceptionSource?: () => BrainBioPerceptionState
  // Motivo dell'ultimo regime (chiusura Item 2 §3): accompagna il log di
  // cambio regime così che una transizione sia leggibile senza dedurla. Fonte
  // separata da `bioPerceptionSource` per non gonfiare il payload passato ai
  // renderer via `setPerception`. Opzionale: senza, il log resta com'era.
  bioRegimeReasonSource?: () => BrainBioRegimeReason | null
}

type RevisionSessionImage = {
  storyId: string
  frameId: string
  frameIndex: number
  title: string
  energy: number
  raster: Blob
  renderMode?: RevisionImageRenderMode
}

export function createBrainController(
  container: HTMLElement,
  options: BrainControllerOptions = {},
) {
  brainLog('pipeline', 'inizializzazione Brain', {
    pipelineRevision: BRAIN_CONFIG.pipelineRevision,
  })
  const root = document.createElement('div')
  Object.assign(root.style, {
    position: 'absolute',
    inset: '0',
    overflow: 'hidden',
    pointerEvents: 'none',
    contain: 'layout style paint',
  })
  const svgHost = document.createElement('div')
  Object.assign(svgHost.style, {
    position: 'absolute',
    inset: '0',
    zIndex: '1',
    willChange: 'transform',
    transform: 'translateZ(0)',
    contain: 'layout style paint',
  })
  const edgeSoftener = document.createElement('div')
  Object.assign(edgeSoftener.style, {
    position: 'absolute',
    inset: '0',
    zIndex: '2',
    pointerEvents: 'none',
  })
  const storyElement = document.createElement('div')
  Object.assign(storyElement.style, {
    position: 'absolute',
    left: '0',
    top: '12px',
    bottom: '12px',
    zIndex: '3',
    width: 'min(310px, 23vw)',
    boxSizing: 'border-box',
    padding: '12px 12px 14px 13px',
    overflow: 'hidden',
    color: '#73ef8a',
    background:
      'repeating-linear-gradient(0deg, rgba(92,255,122,0.035) 0, rgba(92,255,122,0.035) 1px, transparent 1px, transparent 4px), rgba(2, 13, 6, 0.72)',
    border: '1px solid rgba(87, 221, 110, 0.24)',
    borderLeft: '0',
    borderRadius: '0 2px 2px 0',
    boxShadow:
      '0 0 12px rgba(29,150,53,0.08), inset 0 0 18px rgba(31,111,48,0.08)',
    fontFamily: '"SFMono-Regular", "IBM Plex Mono", "Courier New", monospace',
    // Caratteri più grandi e pannello meno visibile (Capo Supremo 2026-10-19).
    fontSize: 'clamp(14px, 0.95vw, 17px)',
    fontWeight: '500',
    lineHeight: '1.42',
    letterSpacing: '0.035em',
    opacity: '0.4',
    whiteSpace: 'pre-line',
    textShadow: '0 0 4px rgba(84,255,115,0.28)',
    display: 'flex',
    flexDirection: 'column',
    willChange: 'transform',
    transform: 'translateZ(0)',
    contain: 'layout style paint',
  })
  const italianStoryElement = document.createElement('div')
  Object.assign(italianStoryElement.style, {
    minHeight: '0',
    overflow: 'hidden',
    flex: '1 1 auto',
  })
  const englishStoryElement = document.createElement('div')
  Object.assign(englishStoryElement.style, {
    display: 'none',
    maxHeight: '27%',
    minHeight: '0',
    marginTop: '9px',
    paddingTop: '7px',
    overflow: 'hidden',
    borderTop: '1px solid rgba(87, 221, 110, 0.16)',
    color: '#6eba78',
    fontSize: '0.76em',
    lineHeight: '1.3',
    letterSpacing: '0.02em',
    opacity: '0.46',
  })
  const onlineInputElement = document.createElement('div')
  Object.assign(onlineInputElement.style, {
    display: 'none',
    maxHeight: '22%',
    minHeight: '0',
    marginTop: '9px',
    paddingTop: '7px',
    overflow: 'hidden',
    borderTop: '1px solid rgba(87, 221, 110, 0.16)',
    color: '#4f9c63',
    fontSize: '0.74em',
    lineHeight: '1.3',
    letterSpacing: '0.02em',
    opacity: '0.4',
  })
  const processMonitor = document.createElement('div')
  processMonitor.setAttribute('aria-live', 'polite')
  processMonitor.dataset.brainProcessMonitor = 'true'
  Object.assign(processMonitor.style, {
    position: 'relative',
    flex: '0 0 clamp(118px, 18vh, 168px)',
    minHeight: '0',
    margin: '9px -4px -5px',
    padding: '7px 7px 6px',
    overflow: 'hidden',
    border: '1px solid rgba(92,238,115,0.2)',
    background:
      'repeating-linear-gradient(0deg, rgba(92,255,122,0.03) 0, rgba(92,255,122,0.03) 1px, transparent 1px, transparent 4px), rgba(0,8,3,0.86)',
    boxShadow: 'inset 0 0 14px rgba(21,105,39,0.12)',
    color: '#74e68a',
    fontSize: '0.72em',
    lineHeight: '1.28',
    letterSpacing: '0.025em',
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
    opacity: '0.82',
  })
  const processHeader = document.createElement('div')
  Object.assign(processHeader.style, {
    marginBottom: '5px',
    paddingBottom: '4px',
    borderBottom: '1px solid rgba(92,238,115,0.2)',
    color: '#9dffac',
    fontSize: '0.9em',
    letterSpacing: '0.08em',
  })
  processHeader.textContent = 'BRAIN // PROCESSO'
  const processBody = document.createElement('div')
  processBody.textContent = 'IN ATTESA DEL PRIMO PASSAGGIO'
  processMonitor.append(processHeader, processBody)
  storyElement.append(
    italianStoryElement,
    englishStoryElement,
    onlineInputElement,
    processMonitor,
  )
  // Barra della storia disattivabile (disp. Capo Supremo 2026-11-28, spenta
  // di default): da spenta resta solo il box dei log in basso a sinistra,
  // sempre visibile, staccato dalla barra (che si dissolve con la storia).
  const processDock = document.createElement('div')
  processDock.dataset.brainProcessDock = 'true'
  Object.assign(processDock.style, {
    position: 'absolute',
    left: '0',
    bottom: '12px',
    zIndex: '3',
    width: 'min(310px, 23vw)',
    height: 'clamp(118px, 18vh, 168px)',
    display: 'flex',
    flexDirection: 'column',
    pointerEvents: 'none',
    fontFamily: '"SFMono-Regular", "IBM Plex Mono", "Courier New", monospace',
    fontSize: 'clamp(14px, 0.95vw, 17px)',
    fontWeight: '500',
    letterSpacing: '0.035em',
    textShadow: '0 0 4px rgba(84,255,115,0.28)',
    opacity: '0.4',
  })
  let storyPanelShown: boolean | null = null
  const applyStoryPanelSetting = (show: boolean) => {
    if (show === storyPanelShown) return
    storyPanelShown = show
    if (show) {
      processMonitor.style.margin = '9px -4px -5px'
      processMonitor.style.flex = '0 0 clamp(118px, 18vh, 168px)'
      storyElement.append(processMonitor)
      storyElement.style.display = 'flex'
      processDock.style.display = 'none'
    } else {
      processMonitor.style.margin = '0'
      processMonitor.style.flex = '1 1 auto'
      processDock.append(processMonitor)
      storyElement.style.display = 'none'
      processDock.style.display = 'flex'
    }
  }
  const statusElement = document.createElement('div')
  Object.assign(statusElement.style, {
    position: 'absolute',
    right: `calc(${RASTER_MONITOR_WIDTH} + 10px)`,
    bottom: '14px',
    zIndex: '3',
    color: '#e7dff1',
    fontFamily: 'monospace',
    fontSize: '10px',
    lineHeight: '1.35',
    letterSpacing: '0.08em',
    textTransform: 'lowercase',
    opacity: String(BRAIN_CONFIG.statusOpacity),
    textAlign: 'right',
    whiteSpace: 'pre-line',
    willChange: 'transform',
    transform: 'translateZ(0)',
  })
  const currentImageCaption = document.createElement('div')
  currentImageCaption.setAttribute('aria-live', 'polite')
  currentImageCaption.dataset.brainCurrentImage = 'true'
  Object.assign(currentImageCaption.style, {
    position: 'absolute',
    left: '50%',
    bottom: '16px',
    zIndex: '3',
    width: 'min(640px, 54vw)',
    maxHeight: '3.2em',
    padding: '6px 12px',
    overflow: 'hidden',
    color: '#f7fff4',
    background: 'rgba(2, 9, 5, 0.64)',
    border: '1px solid rgba(207, 255, 216, 0.34)',
    borderRadius: '4px',
    boxShadow: '0 2px 14px rgba(0, 0, 0, 0.46)',
    fontFamily: '"SFMono-Regular", "IBM Plex Mono", "Courier New", monospace',
    fontSize: 'clamp(9px, 0.64vw, 11px)',
    fontWeight: '500',
    lineHeight: '1.38',
    letterSpacing: '0.035em',
    textAlign: 'center',
    whiteSpace: 'normal',
    opacity: '0.92',
    textShadow: '0 1px 5px rgba(0, 0, 0, 0.92)',
    willChange: 'transform',
    transform: 'translate3d(-50%, 0, 0)',
    pointerEvents: 'none',
  })
  const rasterMonitor = document.createElement('div')
  Object.assign(rasterMonitor.style, {
    position: 'absolute',
    top: '12px',
    right: '0',
    zIndex: '3',
    width: RASTER_MONITOR_WIDTH,
    maxHeight: 'calc(100vh - 24px)',
    boxSizing: 'border-box',
    padding: '6px 6px 7px',
    overflow: 'hidden',
    color: '#6bea83',
    background:
      'repeating-linear-gradient(0deg, rgba(88,255,115,0.025) 0, rgba(88,255,115,0.025) 1px, transparent 1px, transparent 4px), rgba(2,13,6,0.68)',
    border: '1px solid rgba(87,221,110,0.22)',
    borderRight: '0',
    borderRadius: '2px 0 0 2px',
    fontFamily: '"SFMono-Regular", "IBM Plex Mono", "Courier New", monospace',
    fontSize: '9px',
    lineHeight: '1.3',
    letterSpacing: '0.045em',
    opacity: '0.546',
    willChange: 'transform',
    transform: 'translateZ(0)',
    contain: 'layout style paint',
  })
  const rasterHeader = document.createElement('div')
  rasterHeader.textContent = 'PSICHEDEL // BUFFER GREZZO'
  Object.assign(rasterHeader.style, {
    marginBottom: '4px',
    paddingBottom: '3px',
    borderBottom: '1px solid rgba(87,221,110,0.22)',
  })
  const rasterList = document.createElement('div')
  Object.assign(rasterList.style, {
    display: 'grid',
    gap: '4px',
  })
  rasterMonitor.append(rasterHeader, rasterList)
  // INDICATORE PALETTE (disp. Capo Supremo 2026-10-08): i colori della
  // palette della storia corrente, in basso a sinistra, come mattoncini
  // rettangolari affiancati nell'ordine originale della palette. Riferimento
  // visivo minimale: nessun testo, bordo, etichetta o box contenitore, e
  // nessuna reazione all'audio — è un elemento statico, non materia visiva,
  // quindi non apre un secondo ciclo di movimento né costa nel budget RAF.
  // Disposizione del Capo Supremo 2026-10-11: mostra i colori mandati alle
  // luci DMX (dominanti del raster, già portati a colore da palco), non più
  // la palette nominale della storia. Si aggiorna a ogni fotogramma.
  const paletteIndicator = document.createElement('div')
  paletteIndicator.dataset.brainPaletteIndicator = 'true'
  Object.assign(paletteIndicator.style, {
    position: 'absolute',
    left: '10px',
    bottom: '10px',
    // Sopra il pannello storia, che occupa lo stesso angolo finché non
    // dissolve a 0 all'inizio della visualizzazione.
    zIndex: '4',
    display: 'flex',
    gap: '2px',
    pointerEvents: 'none',
    opacity: String(BRAIN_CONFIG.statusOpacity + 0.34),
    willChange: 'transform',
    transform: 'translateZ(0)',
  })
  const renderPaletteIndicator = (palette: readonly string[]): void => {
    paletteIndicator.replaceChildren(
      ...palette.map((color) => {
        const brick = document.createElement('span')
        Object.assign(brick.style, {
          display: 'block',
          width: '9px',
          height: '4px',
          background: color,
        })
        return brick
      }),
    )
  }
  root.append(
    svgHost,
    edgeSoftener,
    storyElement,
    processDock,
    rasterMonitor,
    currentImageCaption,
    statusElement,
    paletteIndicator,
  )
  // Default spento finché non arriva il primo stato con le impostazioni.
  applyStoryPanelSetting(false)
  container.appendChild(root)
  const animatronixStage = createAnimatronixStage(root)
  // Nodi con animazione precostituita (PIANO-065): uno degli SVG di
  // `config/animated-svg/` a caso, mai lo stesso due volte di fila. Il testo
  // resta in memoria dopo la prima lettura (sono pochi file).
  const animatedSvgCache = new Map<string, string>()
  let animatedSvgNames: string[] | null = null
  let previousAnimatedSvg: string | null = null
  const loadAnimatedSvg = async () => {
    const api = window.fxOutput
    if (!api?.listAnimatedSvgs || !api.readAnimatedSvg) return null
    animatedSvgNames ??= await api.listAnimatedSvgs()
    const name = pickAnimatedSvg(animatedSvgNames, previousAnimatedSvg)
    if (!name) return null
    previousAnimatedSvg = name
    let text = animatedSvgCache.get(name)
    if (text === undefined) {
      text = await api.readAnimatedSvg(name)
      animatedSvgCache.set(name, text)
    }
    brainLog('constellation', 'nodo animato pronto', { name })
    return { name, text }
  }
  const constellationStage = createStoryConstellationStage(root, { loadAnimatedSvg })
  // VARCO DOMINA (PIANO-067). `dominaCycle` è l'unica sorgente di verità
  // della dimensione attiva e dell'attraversamento (nota del Vicario §2): qui
  // sotto ci sono solo le risorse della dimensione, nessun timer del ciclo.
  const dominaCycle = createDominaCycle()
  const dominaApi = window.fxOutput
  const dominaLibrary = createDominaPhotoLibrary(
    dominaApi?.listDominaImages && dominaApi.readDominaImage
      ? {
          list: () => dominaApi.listDominaImages?.() ?? Promise.resolve([]),
          read: (name) => dominaApi.readDominaImage?.(name) ?? Promise.reject(new Error('IPC assente')),
        }
      : null,
  )
  let dominaPreflight = false
  let dominaTrack: DominaTrack | null = null
  let dominaHud: DominaHud | null = null
  let dominaLastNow: number | null = null
  let dominaEntryCount = 0
  // Dopo l'uscita non si rientra nella storia interrotta (brief §20): la rete
  // vaga finché una storia nuova è pronta.
  let dominaReturnWandering = false
  const consciousnessMotionLayer = createBrainConsciousnessMotionLayer(root)
  const unsubscribeProcessMonitor = subscribeBrainLog((entry) => {
    processHeader.textContent =
      `BRAIN // ${entry.stage.toLocaleUpperCase()} // ${
        entry.level === 'warn' ? 'ATTENZIONE' : 'PROCESSO'
      }`
    processHeader.style.color =
      entry.level === 'warn' ? '#e6b66f' : '#9dffac'
    processBody.textContent = processMonitorText(entry)
  })
  // BrainPhrasesBaseStory di Sessione (disp. Capo Supremo 2026-09-18): un
  // input online non si accoda in fondo al file — si inserisce esattamente
  // nel punto della sequenza in cui il cursore si trova in quel momento
  // (`insertPhraseAtCursor`), così la storia base può riprendere dal
  // paragrafo successivo senza saltarlo né rileggerlo una seconda volta.
  const insertOnlinePhraseIntoSessionSequence = (text: string): void => {
    pendingSessionSequenceWrite = pendingSessionSequenceWrite
      .then(async () => {
        const raw = await window.fxOutput!.readBrainConfigFile('brainPhrases.txt')
        const { lines, nextCursor } = insertPhraseAtCursor(
          parseBrainPhrases(raw),
          phraseCursor,
          text,
        )
        phraseCursor = nextCursor
        await window.fxOutput!.writeBrainPhrasesFile(`${lines.join('\n')}\n`)
        brainLog('pipeline', 'input online inserito nella sequenza di Sessione', {
          preview: text.slice(0, 200),
          insertedAtCursor: nextCursor - 1,
          sequenceLength: lines.length,
        })
      })
      .catch((error) => {
        brainWarn(
          'pipeline',
          'inserimento dell\'input online nella sequenza di Sessione fallito; storia dedicata non compromessa',
          { error, preview: text.slice(0, 200) },
        )
      })
  }
  // Un input online arriva in qualsiasi momento dello show: gli si dedica
  // subito una storia, prioritaria sulle storie casuali non ancora mostrate.
  brainLog('pipeline', 'sottoscrizione input online', {
    apiDisponibile: typeof window.fxOutput?.onPublicOnlinePhrase === 'function',
  })
  const unsubscribeOnlinePhrase =
    typeof window.fxOutput?.onPublicOnlinePhrase === 'function'
      ? window.fxOutput.onPublicOnlinePhrase((text) => {
          brainLog('pipeline', 'evento publicOnlinePhrase ricevuto dal main', {
            preview: text.slice(0, 200),
            destroyed,
          })
          if (destroyed) return
          if (!text.trim()) {
            brainWarn('pipeline', 'input online vuoto ignorato', {})
            return
          }
          // PIANO-051: la frase entra in brainPhrases.txt già riscritta,
          // quando Qwen la elabora per la sua storia dedicata.
          pendingOnlinePhrases.push(text)
          storyQueue.length = 0
          brainLog('pipeline', 'input online ricevuto: storia dedicata in coda prioritaria', {
            preview: text.slice(0, 200),
          })
          void generateNext()
        })
      : (() => {
          brainWarn(
            'pipeline',
            'onPublicOnlinePhrase non disponibile nel preload: input online disattivato — riavvia completamente pnpm dev/electron',
          )
          return () => {}
        })()

  const rasterUrls = new Set<string>()
  const rasterPreviewBlobs = new Map<string, Blob>()

  const showRawRaster = (preview: PsychedelRasterPreview) => {
    if (destroyed) return
    rasterPreviewBlobs.set(
      `${preview.storyId}:${preview.frameId}`,
      preview.blob,
    )
    const url = URL.createObjectURL(preview.blob)
    rasterUrls.add(url)
    const entry = document.createElement('div')
    entry.dataset.url = url
    Object.assign(entry.style, {
      padding: '3px',
      background: 'rgba(1,8,3,0.72)',
      border: '1px solid rgba(92,238,115,0.2)',
    })
    const lens = document.createElement('div')
    const imageConfig = getBrainRenderingConfig().image
    Object.assign(lens.style, {
      position: 'relative',
      width: '100%',
      aspectRatio: `${imageConfig.width} / ${imageConfig.height}`,
      overflow: 'hidden',
      marginBottom: '2px',
      borderRadius: '44% 48% 46% 42% / 34% 38% 46% 42%',
      background: '#031008',
      boxShadow:
        'inset 0 0 16px rgba(0,0,0,0.9), inset 0 0 5px rgba(129,255,159,0.36), 0 0 7px rgba(73,225,107,0.12)',
    })
    const image = document.createElement('img')
    image.src = url
    image.alt = `Raster grezzo ${preview.frameTitle}`
    image.loading = 'eager'
    image.decoding = 'async'
    Object.assign(image.style, {
      display: 'block',
      width: '100%',
      height: '100%',
      objectFit: 'contain',
      objectPosition: 'center',
    })
    const dreamLensOverlay = document.createElement('div')
    Object.assign(dreamLensOverlay.style, {
      position: 'absolute',
      inset: '0',
      background:
        'radial-gradient(ellipse at 46% 42%, transparent 0 34%, rgba(102,255,139,0.055) 48%, rgba(2,18,8,0.38) 72%, rgba(0,5,2,0.88) 100%), radial-gradient(ellipse at 32% 24%, rgba(215,255,226,0.2) 0 2%, transparent 11%)',
      boxShadow:
        'inset 10px 4px 17px rgba(168,255,190,0.08), inset -12px -8px 22px rgba(0,0,0,0.72)',
    })
    const bottleRings = document.createElement('div')
    Object.assign(bottleRings.style, {
      position: 'absolute',
      inset: '5%',
      borderRadius: '50%',
      border: '1px solid rgba(137,255,163,0.15)',
      boxShadow:
        '0 0 0 4px rgba(5,30,12,0.16), inset 0 0 9px rgba(159,255,180,0.08)',
    })
    lens.append(image, dreamLensOverlay, bottleRings)
    const label = document.createElement('div')
    const qualityLabel =
      preview.mode === 'high-quality'
        ? 'ALTA QUALITÀ'
        : preview.mode === 'enhanced'
          ? 'MIGLIORATA'
          : preview.mode === 'interlude'
            ? 'INTERLUDIO 4 STEP'
          : 'STANDARD'
    label.textContent = `${preview.frameId.toUpperCase()} // TENTATIVO_${preview.attempt} // ${qualityLabel}\n${preview.model}`
    Object.assign(label.style, {
      whiteSpace: 'pre-line',
      fontSize: '7px',
      opacity: '0.62',
      marginBottom: '2px',
    })
    const dreamCaption = document.createElement('div')
    const compactMeaning =
      preview.dreamMeaning.length > 84
        ? `${preview.dreamMeaning.slice(0, 81).trimEnd()}…`
        : preview.dreamMeaning
    dreamCaption.textContent = `PROMPT IMMAGINE > ${preview.frameTitle.toLocaleUpperCase()}\n${compactMeaning}`
    Object.assign(dreamCaption.style, {
      whiteSpace: 'pre-line',
      color: '#88f19a',
      fontSize: '7px',
      lineHeight: '1.2',
      maxHeight: '2.4em',
      overflow: 'hidden',
      letterSpacing: '0.025em',
      textShadow: '0 0 3px rgba(84,255,115,0.24)',
    })
    entry.append(lens, label, dreamCaption)
    rasterList.appendChild(entry)
    while (rasterList.children.length > BRAIN_CONFIG.renderFrameCount) {
      const oldest = rasterList.firstElementChild as HTMLElement | null
      const oldestUrl = oldest?.dataset.url
      if (oldestUrl) {
        const oldestImage = oldest?.querySelector<HTMLImageElement>('img')
        if (oldestImage) oldestImage.src = ''
        URL.revokeObjectURL(oldestUrl)
        rasterUrls.delete(oldestUrl)
      }
      oldest?.remove()
    }
    // Ciclo di Revisione (PIANO-034): solo immagini a qualità piena
    // entrano nell'archivio — 'interlude' (4 step) non viene mai
    // archiviata, non solo esclusa al recupero.
    if (preview.mode !== 'interlude') {
      const story = findStoryById(preview.storyId)
      const frameIndexInStory = story?.frames.findIndex((frame) => frame.id === preview.frameId) ?? -1
      const frame = frameIndexInStory >= 0 ? story?.frames[frameIndexInStory] : undefined
      if (story && frame && frameIndexInStory >= 0) {
        void archiveHighQualityFrame(story, frame, frameIndexInStory, preview.blob)
      }
    }
  }

  let destroyed = false
  // Contatore locale della messa in onda: rende ogni esito di `resolve()`
  // identificabile senza dedurlo dai marker asincroni di preparazione plugin.
  let rendererResolutionSequence = 0
  // `longFrameBlockedUntil` (9-20s) serve al pacing della PROSSIMA
  // generazione, non alla ricchezza visiva del renderer attivo: con gap
  // RAF frequenti quella finestra resta quasi sempre estesa, e
  // propagarla a `setResourcePressure` degradava i renderer per la
  // maggior parte del tempo, non solo durante gli stalli reali
  // (segnalato dal Capo Supremo: "ridotto mobilità e sensibilità
  // musicale"). Il passthrough/flash ha bisogno solo di coprire il
  // momento dello stallo, non l'intera finestra di backoff — un impulso
  // breve, dedicato, distinto dalla finestra lunga di generazione.
  const VISUAL_PRESSURE_PULSE_MS = 2_500
  // Varco Percettivo armato in coda per il moto di coscienza (vedi
  // `requestConsciousnessInfluence`): da quando il candidato è "in coda"
  // all'attivazione vera passa fino a un'intera durata di beat (il layer
  // aspetta `rhythm.beat`, non un tempo fisso) — più lungo del breve
  // impulso GPU, serve un margine che sopravviva a un beat irregolare.
  const CONSCIOUSNESS_MOTION_PULSE_LEAD_MS = 4_000
  let visualPressurePulseUntil = 0
  // Il Varco resta acceso per TUTTA la durata dell'inferenza immagine, non
  // per un tempo fisso (direttiva del Consigliere del Capo Supremo): la
  // finestra a impulso `VISUAL_PRESSURE_PULSE_MS` (2,5 s) era più corta del
  // fotogramma che deve coprire (4,6–11,7 s osservati nei log), e l'unico
  // meccanismo che la estendeva nel corpo del fotogramma era l'evento
  // reattivo `long-frame` — che per costruzione scatta a scatto già visto.
  // Questo latch è distinto dalla finestra lunga di backoff della
  // generazione (`longFrameBlockedUntil`, 9–20 s): copre solo il carico GPU
  // reale, delimitato, non l'intera coda di raffreddamento.
  let imageInferenceActive = false
  const reportThermalEvent = (event: BrainThermalSchedulerEvent) => {
    if (event.type === 'long-frame') {
      visualPressurePulseUntil = performance.now() + VISUAL_PRESSURE_PULSE_MS
      brainWarn('thermal', 'gap RAF: estendo la pausa prima della prossima inferenza', event)
      return
    }
    brainLog('thermal', `scheduler inferenza: ${event.type}`, event)
  }
  // Semaforo davanti al carico GPU: il precedente anticipo fisso di 260ms
  // scadeva mentre il passthrough poteva essere ancora in preparazione
  // (createImageBitmap + filtri richiedono talvolta 1-2s). Ora non stimiamo
  // il tempo: il Renderer Host concede la GPU soltanto quando FilterPsiche è
  // completamente `active`, cioè siamo già DENTRO il Varco. Durante l'attesa
  // il medesimo impulso viene mantenuto vivo; nessun secondo gate.
  const armVisualPressureBeforeGpuLoad = async (): Promise<void> => {
    const now = performance.now()
    visualPressurePulseUntil = Math.max(
      visualPressurePulseUntil,
      now + VISUAL_PRESSURE_PULSE_MS,
    )
    const getPressureHosts = (): BrainSvgController[] =>
      [currentSvg, outgoingSvg].filter(
        (controller): controller is BrainSvgController =>
          controller?.isResourcePressureReady !== undefined,
      )
    if (getPressureHosts().length === 0) return
    await new Promise<void>((resolve) => {
      const waitForVarco = (): void => {
        if (destroyed) {
          resolve()
          return
        }
        visualPressurePulseUntil = Math.max(
          visualPressurePulseUntil,
          performance.now() + VISUAL_PRESSURE_PULSE_MS,
        )
        const pressureHosts = getPressureHosts()
        // Se nel frattempo il fotogramma è cambiato, interroghiamo i nuovi
        // host visibili: non restiamo appesi a un controller già distrutto.
        if (pressureHosts.length === 0) {
          resolve()
          return
        }
        if (pressureHosts.every((controller) => controller.isResourcePressureReady?.() === true)) {
          resolve()
          return
        }
        window.requestAnimationFrame(waitForVarco)
      }
      window.requestAnimationFrame(waitForVarco)
    })
  }
  const thermalScheduler = new BrainThermalScheduler({
    cooldownMs: BRAIN_CONFIG.imageInferenceCooldownMs,
    lowPowerCooldownMs: BRAIN_CONFIG.lowPowerImageInferenceCooldownMs,
    longFrameThresholdMs: BRAIN_CONFIG.imageInferenceLongFrameThresholdMs,
    severeLongFrameThresholdMs:
      BRAIN_CONFIG.imageInferenceSevereFrameThresholdMs,
    longFrameBackoffMs: BRAIN_CONFIG.imageInferenceLongFrameBackoffMs,
    severeLongFrameBackoffMs:
      BRAIN_CONFIG.imageInferenceSevereFrameBackoffMs,
    onEvent: reportThermalEvent,
  })
  const psychedel = new Psichedel(
    undefined,
    undefined,
    showRawRaster,
    async (active) => {
      brainPerformanceMetrics.setInference(active)
      // Ogni anteprima resta visibile mentre UNet prepara la successiva.
      rasterList.style.display = 'grid'
      edgeSoftener.style.display = active ? 'none' : 'block'
      root.setAttribute(
        'data-brain-image-inference',
        active ? 'active' : 'idle',
      )
      if (active) {
        // Si arma prima del carico GPU come già faceva (attende di essere
        // dentro il Varco prima che l'inferenza parta); il latch tiene poi
        // il Varco acceso per l'intero fotogramma e lo spegne al `finally`
        // di `psichedel.ts` (`onImageGenerationState(false)`), non dopo un
        // tempo fisso.
        await armVisualPressureBeforeGpuLoad()
        imageInferenceActive = true
      } else {
        imageInferenceActive = false
      }
    },
    thermalScheduler,
  )
  let storyAi: BrainAiClient | null = null
  let brainTranslator: BrainTranslator | null = null
  let status: BrainStatus | null = null
  let currentProduction: BrainProduction | null = null
  let nextProduction: BrainProduction | null = null
  let pendingStory: BrainProduction['story'] | null = null
  let storyPanelTimerId = 0
  let visibleStoryPanelId: string | null = null
  const storyQueue: BrainProduction['story'][] = []
  // Un input online in coda ha priorità sulla prossima generazione: gli
  // spetta una storia tutta sua, non solo un contributo al campionamento
  // casuale. Le storie già in coda ma non ancora mostrate vengono scartate
  // per farlo emergere subito dopo quella in corso, senza interrompere la
  // storia attualmente visibile.
  const pendingOnlinePhrases: string[] = []
  let recyclingStoryFrames = false
  let generating = false
  let frameIndex = 0
  let frameStartedAt = 0
  let transitionStartedAt = 0
  let silenceStartedAt: number | null = null
  let currentFrameMorphPattern: BrainFrameMorphPattern = 'marea'
  let activeFrameTiming = calculateBrainFrameTiming(
    500,
    getBrainRenderingConfig().timing.frameDurationMs,
    'marea',
  )
  let previousFrameMorphPattern: BrainFrameMorphPattern | null = null
  // Modalità di resa della raster del fotogramma corrente: alimenta il gate
  // `interlude` di PsicoFantasma nel selettore (PIANO-043 034-20).
  let currentFrameRenderMode: ImageRenderMode | undefined
  let currentSvg: BrainSvgController | null = null
  let outgoingSvg: BrainSvgController | null = null
  const offlineWindow = new BrainOfflineGenerationWindow({
    maxDurationMs: BRAIN_CONFIG.offlineWindowMaxMs,
    onBeginOffline: () => {
      currentSvg?.setOfflineHold?.(true)
      brainLog('offline-gen', 'generazione concorrente iniziata: visuale dinamica alleggerita')
    },
    onEndOffline: () => {
      currentSvg?.setOfflineHold?.(false)
      brainLog('offline-gen', 'generazione concorrente conclusa: renderer pieno ripristinato')
    },
  })
  const print2dModes = new Map<string, BrainPrint2dMode>()
  const brainRendererRegistry = createDefaultBrainRendererRegistry()
  const brainVectorSceneCache = new BrainVectorSceneCache(
    new BrainVectorizer(),
    BRAIN_CONFIG.renderFrameCount * 2,
  )
  // PIANO-040 (brief §17): regime bio-percettivo derivato lato Output,
  // iniettato come callback — stesso pattern di `getPressureHint`/
  // `getBoostHint` qui sotto, non un nuovo meccanismo di trasporto.
  // `'unresolved'` di fallback se la sorgente non è ancora disponibile
  // (avvio, o Brain usato senza `bioPerceptionSource`, es. nei test).
  const getBioRegime = (): BrainBioRegime => options.bioPerceptionSource?.().regime ?? 'unresolved'
  const brainRendererSelector = new BrainRendererSelector(
    brainRendererRegistry.ids(),
    undefined,
    undefined,
    () => performance.now() < thermalScheduler.getSnapshot().longFrameBlockedUntil,
    () => revisionCycleActive,
    getBioRegime,
    () => currentFrameRenderMode,
  )
  let transitionCounterpartShapes: BrainMorphShape[] = []
  let lastSentPerceptionState: BrainBioPerceptionState | null = null
  let lastLoggedBioRegime: BrainBioRegime | null = null
  let latestPayload: VisualStatePayload | null = null
  // Cursore della traversata sequenziale sulla base curata: azzerato insieme
  // a tutto lo stato narrativo a ogni ricreazione del controller (cambio
  // renderer, reload Output, riavvio app) — nessuna persistenza a parte.
  let phraseCursor = 0
  // Memoria lunga del sogno: una voce per storia ordinaria andata in onda,
  // campionata in modo distribuito (non le ultime) per popolare sessionMemo
  // ai cicli periodici "Questo sogno". Vedi dreamMemoryBufferCapacity.
  const dreamMemoryBuffer: string[] = []
  // Serializza le scritture di BrainPhrasesBaseStory di Sessione (disp.
  // Capo Supremo 2026-09-18): più input online possono arrivare a ridosso
  // l'uno dell'altro (stesso giro di poll), ciascuno legge-splice-scrive
  // `brainPhrases.txt` — incatenati qui perché due scritture in corsa non si
  // sovrascrivano a vicenda perdendo un inserimento.
  let pendingSessionSequenceWrite: Promise<void> = Promise.resolve()
  let recentStories: DreamStoryMemory[] = []
  let nextContinuityPhrase: string | null = null
  let recentBridges: string[] = []
  let sessionMemo: SessionMemo | null = null
  let ordinaryStoriesSinceSynthesis = 0
  let nextSessionSynthesisAt = selectSessionSynthesisInterval()
  const consciousnessEpisodeId = `brain-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
  const consciousnessCore = new CoscienzaCore(consciousnessEpisodeId)
  let consciousnessBeginningState: 'idle' | 'saving' | 'done' = 'idle'
  let nextConsciousnessBeginningAttemptAt = 0
  const generationFailures = new Map<string, number>()
  let retryAttempt = 0
  let rafId = 0
  let retryTimerId = 0
  let generationCooldownTimerId = 0
  let nextGenerationAllowedAt = 0
  let nextGenerationTargetAt = 0
  // HYPNOTIC ZOOM ANNIDATO (disp. Capo Supremo, 2026-09-22): ordinale
  // progressivo delle storie generate in questa sessione, per la
  // periodicità "1 storia speciale ogni 8" — mai casualizzata.
  let producedStoryCount = 0
  const NESTED_ZOOM_STORY_PERIOD = 8
  const NESTED_ZOOM_DENOISING_STEPS = 22
  let completedStoryRendererPasses = 0
  let storyStartedAt = 0
  let storyCycleCompletionReported = false
  let storyCycleInterludeCompleted = false
  let animatronixRunning = false
  // Nessun moto di coscienza fino a qui dopo la fine di ANIMATRONIX (copre
  // la dissolvenza d'uscita e il rientro nella storia).
  let animatronixQuietUntil = 0
  let animatronixWaitStartedAt: number | null = null
  let animatronixCovering = false
  let animatronixHandledStoryId: string | null = null
  let animatronixPreparingStoryId: string | null = null
  let animatronixPrepared: {
    storyId: string
    rasters: AnimatronixRasterPrep[]
  } | null = null
  let animatronixLastNow: number | null = null
  let animatronixCursor: number | undefined
  let animatronixAvoidHighSalience: AnimatronixGrammar[] = []
  // STORY CONSTELLATION (PIANO-061): giri fra una storia e l'altra e
  // all'avvio, prima che esista un raster.
  let constellationRunning = false
  let constellationBoot = false
  // Raster della soglia: ultima immagine della storia che si chiude (uscita)
  // e prima immagine della storia pronta (ingresso).
  let constellationClosing: { storyId: string; raster: ConstellationRaster | null } | null = null
  let constellationClosingPreparingId: string | null = null
  let constellationTargetStoryId: string | null = null
  let constellationGpuHold = false
  // Flusso dei neuroni (disp. Capo Supremo 2026-11-06): senza storie pronte
  // si entra in un vecchio neurone (Riattivazione); appena una storia nuova
  // ha due immagini pronte si esce e si entra nel suo nodo, dove si resta
  // finché la storia non è completa.
  let constellationEntryKind: 'new' | 'old' | null = null
  // Storia nuova con almeno due immagini pronte, ancora in generazione.
  let progressiveCandidate: BrainProduction | null = null
  let constellationUnavailable = false
  let constellationHandledStoryId: string | null = null
  // Prima storia pronta durante un giro d'avvio: parte alla fine del giro.
  let constellationPendingProduction: BrainProduction | null = null
  let constellationLastNow: number | null = null
  let consciousnessMotionPausedAt: number | null = null
  const consciousnessMotionMemoryIds = new Set<string>()
  const consciousnessMotionStoryIds = new Set<string>()
  // Ciclo di Revisione (PIANO-034): alla chiusura di ogni storia vengono
  // fissate tre immagini. Dalla seconda storia, le terne di tutte le storie
  // precedenti ritornano in ordine cronologico, deformate da un morphing
  // intensificato — filosofia.md §1 (Lowen: carica/scarica) e §2
  // (invarianti onirici, "un elemento ritorna deformato").
  const revisionSessionMemory = new RevisionSessionMemory<RevisionSessionImage>()
  let revisionCycleActive = false
  let revisionCycleActiveUntil = 0
  let pendingProductionAfterRevisionCycle: BrainProduction | null = null
  // Una sola Riattivazione per storia completata: se alla fine del ciclo la
  // storia successiva vera non è ancora pronta, il ricircolo leggero
  // riprende sulla stessa `currentProduction` (già completata) finché non
  // arriva — senza questo guard, il prossimo confine di fotogramma
  // ritriggerebbe `requestRevisionCycleAtBoundary` sulla stessa storia già
  // riattivata, intrappolando in un loop di raster vecchi invece di
  // avanzare (segnalato dal Capo Supremo, 2026-09-22).
  let revisionCycleCompletedForStoryId: string | null = null
  // Il prossimo `applyFrame` è l'ingresso di una storia nuova che interrompe
  // immagini vecchie (Riattivazione o ricircolo): morph rapido, vedi
  // `shortenBrainFrameEntryTransition`.
  let fastEntryPending = false
  const applySurfaceConfig = () => {
    const { edgeFeatherPx, edgeDarkness } =
      getBrainRenderingConfig().composition
    edgeSoftener.style.boxShadow =
      edgeFeatherPx > 0
        ? `inset 0 0 ${edgeFeatherPx}px rgba(0, 0, 0, ${edgeDarkness})`
        : 'none'
  }
  applySurfaceConfig()

  const rememberBeginning = (payload: VisualStatePayload): void => {
    const now = performance.now()
    if (
      consciousnessBeginningState !== 'idle' ||
      now < nextConsciousnessBeginningAttemptAt
    ) return
    const draft = createOriginMemoryDraft(payload, consciousnessEpisodeId)
    if (!draft) return
    const outputApi = window.fxOutput
    if (!outputApi) return
    consciousnessBeginningState = 'saving'
    void outputApi.saveConsciousnessMemory(draft).then((result) => {
      consciousnessBeginningState = 'done'
      brainLog('memoria', 'origine o ritorno all’origine salvato in Markdown', {
        kind: result.kind,
        memoryId: result.memoryId,
        relativePath: result.relativePath,
        consultedFiles: result.consultedFiles,
      })
    }).catch((error) => {
      consciousnessBeginningState = 'idle'
      nextConsciousnessBeginningAttemptAt = performance.now() + 10_000
      brainWarn('memoria', 'salvataggio dell’origine rimandato', error)
    })
  }

  const rememberStory = (
    story: BrainProduction['story'],
    memo: readonly string[],
  ): void => {
    const draft = createStoryMemoryDraft(
      story,
      consciousnessEpisodeId,
      memo,
    )
    const outputApi = window.fxOutput
    if (!outputApi) return
    void outputApi.saveConsciousnessMemory(draft).then((result) => {
      brainLog('memoria', 'ricordo onirico salvato in Markdown', {
        created: result.created,
        kind: result.kind,
        memoryId: result.memoryId,
        relativePath: result.relativePath,
        consultedFiles: result.consultedFiles,
      })
    }).catch((error) => {
      brainWarn(
        'memoria',
        'ricordo onirico non salvato: origine assente o archivio non disponibile',
        error,
      )
    })
  }

  const updatePresentConsciousness = (payload: VisualStatePayload): void => {
    const observedAt = payload.audioTimestampMs ?? (
      performance.timeOrigin + performance.now()
    )
    const snapshot = consciousnessCore.observe(payload, observedAt)
    if (!snapshot) return
    const outputApi = window.fxOutput
    if (!outputApi) return
    void outputApi.updateConsciousnessState(snapshot).then((result) => {
      brainLog('coscienza', 'struttura presente aggiornata in Markdown', {
        revision: result.revision,
        relativePath: result.relativePath,
        attention: snapshot.attentionTarget,
        checkpointReason: snapshot.checkpointReason,
        consultedFiles: result.consultedFiles,
      })
    }).catch((error) => {
      brainWarn(
        'coscienza',
        'aggiornamento della struttura presente rimandato',
        error,
      )
    })
  }

  const requestConsciousnessInfluence = async (
    story: BrainProduction['story'] | null,
  ): Promise<ConsciousnessMotionCandidate | null> => {
    const outputApi = window.fxOutput
    if (!outputApi || !story || consciousnessMotionStoryIds.has(story.id)) return null
    consciousnessMotionStoryIds.add(story.id)
    try {
      const candidate = await outputApi.suggestConsciousnessMotion({
        storyId: story.id,
        storyTitle: story.title,
        storySynopsis: story.synopsis,
        frameDescription: story.frames[frameIndex]?.description ?? null,
        excludedMemoryIds: [...consciousnessMotionMemoryIds],
      })
      if (!candidate) return null
      const accepted = consciousnessMotionLayer.offer(
        candidate,
        story.id,
        performance.now(),
      )
      if (!accepted) return null
      // Varco Percettivo in anticipo reale (segnalato dal Capo Supremo:
      // armarlo solo al fronte di salita dell'attivazione non basta, il
      // blocco si vede comunque perché il crossfade parte troppo tardi).
      // Da qui il candidato è "in coda": diventerà attivo al PROSSIMO
      // beat rilevato (`consciousnessMotionLayer.update`, non prima) — un
      // margine reale fino a un'intera durata di beat, non un singolo
      // fotogramma. Si arma qui, non al momento dell'attivazione.
      visualPressurePulseUntil = Math.max(
        visualPressurePulseUntil,
        performance.now() + CONSCIOUSNESS_MOTION_PULSE_LEAD_MS,
      )
      consciousnessMotionMemoryIds.add(candidate.memoryId)
      brainLog('coscienza', 'moto di coscienza preparato', {
        storyId: story.id,
        memoryId: candidate.memoryId,
        kind: candidate.kind,
        relevance: candidate.relevanceReason,
        consultedFiles: candidate.consultedFiles,
      })
      return candidate
    } catch (error) {
      brainWarn('coscienza', 'moto di coscienza rimandato', error)
      return null
    }
  }

  const modelCacheReady = Promise.all([
    reconcileBrainModelCache(),
    loadBrainRenderingConfig().then(applySurfaceConfig),
  ])

  const scheduleGenerationRetry = (infrastructureFailure: boolean) => {
    retryAttempt += 1
    const delayMs = infrastructureFailure
      ? Math.min(
          BRAIN_CONFIG.retryMaximumDelayMs,
          BRAIN_CONFIG.retryInitialDelayMs * 2 ** Math.min(6, retryAttempt - 1),
        )
      : BRAIN_CONFIG.retryInitialDelayMs
    window.clearTimeout(retryTimerId)
    retryTimerId = window.setTimeout(() => {
      retryTimerId = 0
      void generateNext()
    }, delayMs)
    brainWarn('pipeline', 'ciclo infinito: nuova generazione programmata', {
      retryAttempt,
      delayMs,
      infrastructureFailure,
      retainedStoryId: pendingStory?.id ?? null,
      queuedStories: storyQueue.length,
    })
    statusElement.textContent = currentProduction
      ? `brain · visualizzazione\nnuova generazione tra ${Math.ceil(delayMs / 1_000)}s`
      : `brain · generazione\nnuovo tentativo tra ${Math.ceil(delayMs / 1_000)}s`
  }

  const setStatus = (nextStatus: BrainStatus) => {
    if (status === nextStatus) return
    status = nextStatus
    statusElement.textContent =
      status === 'generation'
        ? 'brain · generazione\nin attesa della storia…'
        : status === 'rendering+generation'
          ? 'brain · visualizzazione + generazione'
          : 'brain · visualizzazione'
    brainLog('status', nextStatus)
  }

  const dreamMonitorText = (
    story: BrainProduction['story'],
    frame?: BrainProduction['story']['frames'][number],
    frameNumber?: number,
  ) =>
    [
      'COSCIENZA_ONIRICA // FLUSSO ONIRICO',
      `ID_STORIA > ${story.id}`,
      `SOGGETTO   > ${story.title.toLocaleUpperCase()}`,
      '----------------------------------------',
      story.synopsis,
      ...(story.sessionSynthesis
        ? ['', 'QUESTO SOGNO > SINTESI DELLA SESSIONE']
        : []),
      ...(story.sessionMemo
        ? [
            '',
            'MEMO DI BRAIN',
            ...story.sessionMemo.map(
              (sentence, index) => `${index + 1}. ${sentence}`,
            ),
          ]
        : []),
      ...(story.continuityPhrase
        ? ['', `CONTINUITÀ > ${story.continuityPhrase}`]
        : []),
      ...(frame
        ? [
            '',
            `FOTOGRAMMA_${String((frameNumber ?? 0) + 1).padStart(2, '0')} > ${frame.title.toLocaleUpperCase()}`,
            frame.description,
          ]
        : []),
      '',
      '█ SEGNALE ATTIVO',
    ].join('\n')

  const showStoryPanelFor = (storyId: string): void => {
    if (visibleStoryPanelId === storyId) return
    visibleStoryPanelId = storyId
    window.clearTimeout(storyPanelTimerId)
    // Riattivazione (PIANO-034): la sidebar del testo/storia deve restare
    // nascosta per tutta la durata del ciclo, non solo all'inizio — senza
    // questo controllo la produzione sintetica richiama comunque
    // `setDreamMonitor` per ogni fotogramma e la riporterebbe visibile a
    // metà ciclo.
    if (revisionCycleActive) return
    storyElement.style.transition = 'opacity 900ms ease'
    storyElement.style.opacity = '0.616'
    storyPanelTimerId = window.setTimeout(() => {
      storyElement.style.opacity = '0'
      storyPanelTimerId = 0
    }, 60_000)
  }

  const setDreamMonitor = (
    story: BrainProduction['story'],
    frame?: BrainProduction['story']['frames'][number],
    frameNumber?: number,
    suffix?: string,
  ) => {
    showStoryPanelFor(story.id)
    italianStoryElement.textContent = [
      dreamMonitorText(story, frame, frameNumber),
      ...(suffix ? ['', suffix] : []),
    ].join('\n')
    const englishText = story.englishSynopsis?.trim()
    englishStoryElement.style.display = englishText ? 'block' : 'none'
    englishStoryElement.textContent = englishText
      ? [
          'ENGLISH SOURCE // ORIGINAL NARRATIVE',
          story.englishTitle ? `TITLE > ${story.englishTitle}` : '',
          englishText,
          ...(frame?.imagePrompt ? ['', `FRAME SOURCE > ${frame.imagePrompt}`] : []),
        ]
          .filter(Boolean)
          .join('\n')
      : ''
    // Solo per le storie nate da un input online (non da un rimescolamento
    // delle brainPhrases): un'anteprima dei primi 200 caratteri, in un verde
    // meno evidente rispetto al testo principale della storia.
    const onlinePreview = story.onlineSourceText?.slice(0, 200) ?? null
    onlineInputElement.style.display = onlinePreview ? 'block' : 'none'
    onlineInputElement.textContent = onlinePreview
      ? `INPUT ONLINE >\n${onlinePreview}`
      : ''
  }

  const applyFrame = (
    index: number,
    beatDurationMs = 500,
    beatIndex = 0,
  ) => {
    if (!currentProduction) return
    const scene = currentProduction.scenes[index]
    const frame = currentProduction.story.frames[index]
    if (!scene || !frame) return
    // Prima di ogni `brainRendererSelector.resolve`: il gate `interlude` di
    // PsicoFantasma legge questa modalità (PIANO-043 034-20).
    currentFrameRenderMode = scene.renderMode
    // Log del tipo di immagine (lettera Vice Consigliere §14-§15): stesso
    // pattern dataset già usato per `revisionCycleActive`, letto da
    // OutputApp via polling del DOM — nessun canale di trasporto nuovo.
    root.dataset.framePhase = deriveOneiricPhase(
      index,
      currentProduction.story.frames.length,
    )
    root.dataset.frameQualityProfile = scene.renderMode ?? ''
    const hadVisibleFrame = currentSvg !== null
    outgoingSvg?.destroy()
    outgoingSvg = currentSvg
    transitionCounterpartShapes = currentSvg?.getMorphShapes() ?? []
    if (!outgoingSvg) svgHost.textContent = ''
    else outgoingSvg.element.style.zIndex = '2'
    currentFrameMorphPattern = selectBrainFrameMorphPattern(
      previousFrameMorphPattern,
      transitionPatternRandom(index, beatIndex, completedStoryRendererPasses),
    )
    previousFrameMorphPattern = currentFrameMorphPattern
    activeFrameTiming = calculateBrainFrameTiming(
      beatDurationMs,
      frame.durationMs,
      currentFrameMorphPattern,
      revisionCycleActive,
    )
    if (fastEntryPending) {
      fastEntryPending = false
      if (hadVisibleFrame) {
        activeFrameTiming = shortenBrainFrameEntryTransition(
          activeFrameTiming,
          beatDurationMs,
          frame.durationMs,
        )
      }
    }
    const frameKey = `${currentProduction.story.id}:${frame.id}`
    const synchronizedRaster = scene.raster ?? rasterPreviewBlobs.get(frameKey)
    const rendererSettings = latestPayload?.settings
    const rendererResolveNow = performance.now()
    const resolvedRendererId = synchronizedRaster && rendererSettings
      ? brainRendererSelector.resolve(rendererSettings, rendererResolveNow)
      : synchronizedRaster ? 'print2d' : null
    const productionForRenderer = currentProduction
    const getRendererImageSources = (): BrainRendererImageSource[] => {
      const sources: BrainRendererImageSource[] = []
      const append = (
        sourceIndex: number,
        role: BrainRendererImageSource['role'],
        production: BrainProduction,
      ) => {
        const sourceScene = production.scenes[sourceIndex]
        const sourceFrame = production.story.frames[sourceIndex]
        const raster = sourceScene?.raster ?? (
          sourceFrame
            ? rasterPreviewBlobs.get(`${production.story.id}:${sourceFrame.id}`)
            : undefined
        )
        if (!sourceScene || !sourceFrame || !raster) return
        const id = `${production.story.id}:${sourceFrame.id}`
        if (sources.some((source) => source.id === id)) return
        sources.push({
          id,
          role,
          scene: sourceScene,
          raster,
          narrativeHints: [
            sourceFrame.description,
            sourceFrame.visualIntent,
            sourceFrame.imagePrompt ?? '',
          ],
        })
      }
      append(index, 'current', productionForRenderer)
      if (productionForRenderer.scenes.length > 1) {
        append(
          (index - 1 + productionForRenderer.scenes.length) %
            productionForRenderer.scenes.length,
          'previous',
          productionForRenderer,
        )
      }
      if (nextProduction?.scenes[0]) append(0, 'next', nextProduction)
      else if (productionForRenderer.scenes.length > 1) {
        append(
          (index + 1) % productionForRenderer.scenes.length,
          'next',
          productionForRenderer,
        )
      }
      return sources
    }
    consciousnessMotionLayer.setImageSources(
      productionForRenderer.scenes.flatMap((sourceScene, sourceIndex) => {
        const sourceFrame = productionForRenderer.story.frames[sourceIndex]
        const raster = sourceScene.raster ?? (
          sourceFrame
            ? rasterPreviewBlobs.get(
                `${productionForRenderer.story.id}:${sourceFrame.id}`,
              )
            : undefined
        )
        return sourceFrame && raster
          ? [{
              id: `${productionForRenderer.story.id}:${sourceFrame.id}`,
              raster,
            }]
          : []
      }),
      `${productionForRenderer.story.id}:${frame.id}`,
    )
    currentSvg = synchronizedRaster
      ? createBrainRendererHost(
          svgHost,
          brainRendererRegistry,
          {
            scene,
            raster: synchronizedRaster,
            palette: currentProduction.story.palette,
            printMode: print2dModes.get(frameKey) ?? 'living-ink',
            getImageSources: getRendererImageSources,
            getVectorScene: async () => {
              const source = getRendererImageSources().find(
                (candidate) => candidate.role === 'current',
              )
              if (!source) {
                throw new Error('Raster corrente assente per Vector Morph')
              }
              return brainVectorSceneCache.get(source)
            },
            frameEnergy: frame.energy,
            frameIndex: index,
            frameCount: currentProduction.story.frames.length,
            frameRenderMode: scene.renderMode,
          },
          (settings, now) => brainRendererSelector.resolve(settings, now),
          resolvedRendererId ?? 'print2d',
          () => revisionCycleActive,
          (id, settings, now) => brainRendererSelector.reportRendererFailure(id, settings, now),
          getBioRegime,
          () => brainRendererSelector.eligibleRenderers(),
        )
      : createBrainSvgScene(
          svgHost,
          scene,
          currentProduction.story.palette,
          {
            frameEnergy: frame?.energy ?? 0.5,
            frameIndex: index,
            frameCount: currentProduction.story.frames.length,
          },
        )
    // Un nuovo controller non ha mai ricevuto lo stato bio-percettivo
    // corrente: forza il prossimo `render()` a inviarglielo anche se il
    // valore non è cambiato rispetto all'ultimo invio al controller
    // precedente (§17.3 del brief: "solo quando cambia" si riferisce al
    // valore, non deve mai significare "mai per un renderer appena creato").
    lastSentPerceptionState = null
    currentSvg.element.style.zIndex = '3'
    currentSvg.setOfflineHold?.(offlineWindow.isActive)
    currentSvg.setMorphPattern(currentFrameMorphPattern)
    currentSvg.setOpacity(hadVisibleFrame ? 0 : 1)
    frameIndex = index
    // Un fotogramma che parte in silenzio (o durante un moto di coscienza)
    // comincia dall'istante in cui la timeline è ferma: alla ripresa la
    // compensazione aggiunge solo la pausa vissuta da lui. Prima contava
    // anche il silenzio precedente al suo inizio (log 2026-11-06: primo
    // fotogramma fermo 2 min e 20 s invece di 14 s).
    frameStartedAt = consciousnessMotionPausedAt ?? silenceStartedAt ?? performance.now()
    if (synchronizedRaster) {
      sendRasterColorsToLights(
        synchronizedRaster,
        renderPaletteIndicator,
        latestPayload?.settings?.dmxBrainColorSource !== 'render',
      )
    }
    rendererResolutionSequence += 1
    brainLog('render', 'brainRendererSelector.resolve per fotogramma', {
      sequence: rendererResolutionSequence,
      storyId: currentProduction.story.id,
      storyTitle: currentProduction.story.title,
      frameId: frame.id,
      frameIndex: index,
      frameNumber: index + 1,
      frameCount: currentProduction.story.frames.length,
      rendererId: resolvedRendererId,
      surface: synchronizedRaster ? 'brain-renderer' : 'svg-fallback',
      brainRendererMode: rendererSettings?.brainRendererMode ?? null,
      bioRegime: getBioRegime(),
      frameRenderMode: scene.renderMode ?? null,
      pressureFilterActive:
        rendererResolveNow < thermalScheduler.getSnapshot().longFrameBlockedUntil,
      revisionCycleActive,
      plannedDurationMs: activeFrameTiming.totalMs,
      startedAtMs: frameStartedAt,
    })
    transitionStartedAt = hadVisibleFrame
      ? frameStartedAt
      : frameStartedAt -
        getBrainRenderingConfig().timing.firstFrameTransitionMs
    if (!hadVisibleFrame) {
      currentSvg.setOpacity(1)
    } else {
      currentSvg.setTransition(0, 'enter', transitionCounterpartShapes)
    }
    setDreamMonitor(currentProduction.story, frame, index)
    currentImageCaption.textContent = [
      `PSICHEDEL // ${frame.title}`,
      scene.description,
    ].join('  ·  ')
    brainLog('render', `fotogramma ${index + 1}/${currentProduction.story.frames.length}`, {
      storyId: currentProduction.story.id,
      storyTitle: currentProduction.story.title,
      frameTitle: frame?.title,
      description: frame?.description,
      visualIntent: frame?.visualIntent,
      durationMs: frame?.durationMs,
      morphPattern: currentFrameMorphPattern,
      image: {
        description: scene.description,
        svgLength: scene.svg.length,
      },
    })
  }

  const recycleCurrentStoryFrame = (beatDurationMs = 500, beatIndex = 0) => {
    if (!currentProduction) return
    recyclingStoryFrames = true
    const recyclableFrameCount = currentProduction.scenes.length
    const nextFrameIndex = selectBrainRecycledFrameIndex(
      recyclableFrameCount,
      frameIndex,
    )
    applyFrame(nextFrameIndex, beatDurationMs, beatIndex)
    const recycledFrame = currentProduction.story.frames[nextFrameIndex]
    setDreamMonitor(
      currentProduction.story,
      recycledFrame,
      nextFrameIndex,
      'RICIRCOLO ONIRICO > IMMAGINI ESISTENTI IN MOVIMENTO\nATTESA > NUOVA STORIA',
    )
    brainLog('pipeline', 'ricircolo leggero dei fotogrammi durante l’attesa', {
      storyId: currentProduction.story.id,
      frameIndex: nextFrameIndex,
      imageBufferSize: recyclableFrameCount,
      morphPattern: currentFrameMorphPattern,
    })
  }

  const startProduction = (production: BrainProduction, beatDurationMs = 500, beatIndex = 0) => {
    brainLog('pipeline', 'inizio rendering storia', {
      id: production.story.id,
      title: production.story.title,
      synopsis: production.story.synopsis,
      palette: production.story.palette,
      frameCount: production.story.frames.length,
    })
    for (const frameKey of rasterPreviewBlobs.keys()) {
      if (!frameKey.startsWith(`${production.story.id}:`)) {
        rasterPreviewBlobs.delete(frameKey)
      }
    }
    print2dModes.clear()
    const visualFrames = production.story.frames
    const modeSequence = buildPrint2dModeSequence(visualFrames.length)
    visualFrames.forEach((frame, index) => {
      print2dModes.set(
        `${production.story.id}:${frame.id}`,
        modeSequence[index] ?? 'living-ink',
      )
    })
    currentProduction = production
    // Il residuo di una storia dedicata a un input online entra nella
    // memoria lunga solo ora, alla messa in onda — non alla generazione: il
    // sogno ricorda di aver sognato, non di aver ricevuto.
    if (production.story.onlineSourceText) {
      pushDreamMemoryEntry(dreamMemoryBuffer, buildDreamMemorySummary(production.story))
      brainLog('memoria', 'residuo online entrato in memoria lunga alla messa in onda', {
        storyId: production.story.id,
        dreamMemoryBufferSize: dreamMemoryBuffer.length,
      })
    }
    recyclingStoryFrames = false
    revisionCycleCompletedForStoryId = null
    completedStoryRendererPasses = 0
    storyStartedAt = performance.now()
    storyCycleCompletionReported = false
    storyCycleInterludeCompleted = false
    brainRendererSelector.beginStory(
      production.story.id,
      latestPayload?.settings,
    )
    setDreamMonitor(production.story)
    nextProduction = null
    applyFrame(0, beatDurationMs, beatIndex)
    window.setTimeout(() => void generateNext(), 0)
  }

  // --- Ciclo di Revisione (PIANO-034) ---------------------------------

  const findStoryById = (storyId: string): DreamStory | null => {
    if (currentProduction?.story.id === storyId) return currentProduction.story
    if (nextProduction?.story.id === storyId) return nextProduction.story
    if (pendingStory?.id === storyId) return pendingStory
    return storyQueue.find((story) => story.id === storyId) ?? null
  }

  const archiveHighQualityFrame = async (
    story: DreamStory,
    frame: DreamFrame,
    frameIndexInStory: number,
    blob: Blob,
  ): Promise<void> => {
    const api = window.fxOutput
    if (!api) return
    try {
      const bytes = new Uint8Array(await blob.arrayBuffer())
      const previousEnergy = frameIndexInStory > 0
        ? story.frames[frameIndexInStory - 1]?.energy ?? null
        : null
      const phase = deriveOneiricPhase(frameIndexInStory, story.frames.length)
      const state = deriveBioenergeticState(frame.energy, previousEnergy)
      await api.saveDreamImage({
        tag: combineRevisionTag(phase, state),
        storyId: story.id,
        frameId: frame.id,
        frameIndex: frameIndexInStory,
        energy: frame.energy,
        title: frame.title,
        bytes,
      })
    } catch (error) {
      brainWarn('render', 'salvataggio nell’archivio del Ciclo di Revisione fallito', { error })
    }
  }

  const buildRevisionProduction = (
    images: readonly RevisionSessionImage[],
    palette: DreamStory['palette'],
  ): BrainProduction | null => {
    const storyId = `revision:${Date.now().toString(36)}:${Math.random().toString(36).slice(2, 8)}`
    if (images.length === 0) return null
    const baseDurationMs = getBrainRenderingConfig().timing.frameDurationMs
    const frames: DreamFrame[] = []
    const scenes: PsychedelScene[] = []
    // Le immagini scelte non passano una volta sola: girano per
    // REVISION_CYCLE_LAPS giri, ciascuno più breve del precedente (un
    // ricordo richiamato ripetutamente si consuma più in fretta). L'ordine
    // cronologico originale resta identico in ogni giro.
    for (let lap = 0; lap < REVISION_CYCLE_LAPS; lap += 1) {
      const lapDurationMs = computeRevisionLapDurationMs(baseDurationMs, lap)
      images.forEach((image, index) => {
        const frameId = `${storyId}-lap${lap}-${index}`
        frames.push({
          id: frameId,
          title: image.title || 'Eco',
          description: image.title || '',
          visualIntent: '',
          energy: image.energy,
          durationMs: lapDurationMs,
        })
        scenes.push({
          frameId,
          description: image.title || '',
          svg: '<svg xmlns="http://www.w3.org/2000/svg"/>',
          raster: image.raster,
        })
      })
    }
    if (frames.length === 0) return null
    const story: DreamStory = {
      id: storyId,
      title: 'Riattivazione',
      synopsis: 'Un ricordo già immaginato riaffiora e si ridepone, deformato dal morphing.',
      bridge: null,
      continuityPhrase: null,
      palette,
      sourcePhrases: [],
      invariant: 'un ricordo già immaginato',
      frames,
    }
    return { story, scenes }
  }

  const rememberCompletedStory = (production: BrainProduction): boolean => {
    const storyId = production.story.id
    if (storyId.startsWith('revision:')) return false
    // Correzione (Capo Supremo, 2026-09-18): l'ordine originale escludeva
    // dalla Riattivazione UN'IMMAGINE nata da un moto di coscienza, non
    // un'intera storia. `consciousnessInfluence` oggi è un campo a livello
    // di storia (tinge la palette di tutti e 4 i fotogrammi via
    // `applyConsciousnessPalette`; nessun fotogramma è marcato
    // singolarmente come "quello" del moto di coscienza) — escludere
    // l'intera storia era una generalizzazione errata dell'ordine
    // originale. I 4 fotogrammi Psichedel di una storia con
    // consciousnessInfluence sono raster normali e partecipano alla
    // Riattivazione come qualunque altra storia.
    if (revisionSessionMemory.selectionFor(storyId)) return true
    const selected = selectRevisionStoryImages(
      production.scenes.flatMap((scene, index) => {
        const frame = production.story.frames[index]
        const raster = scene.raster ?? (
          frame ? rasterPreviewBlobs.get(`${storyId}:${frame.id}`) : undefined
        )
        if (!frame || !raster) return []
        return [{
          frameIndex: index,
          renderMode: scene.renderMode,
          value: {
            storyId,
            frameId: frame.id,
            frameIndex: index,
            title: frame.title,
            energy: frame.energy,
            raster,
            renderMode: scene.renderMode,
          },
        }]
      }),
    )
    if (!revisionSessionMemory.remember(storyId, selected)) {
      brainWarn('pipeline', 'terna Riattivazione non fissata; immagini insufficienti', {
        storyId,
        selectedImages: selected.length,
      })
      return false
    }
    brainLog('pipeline', 'terna Riattivazione fissata per la storia', {
      storyId,
      frameIds: selected.map((image) => image.frameId),
      storiesInSessionMemory: revisionSessionMemory.storyIds().length,
    })
    return true
  }

  const beginRevisionCycle = (
    images: readonly RevisionSessionImage[],
    realNextProduction: BrainProduction | null,
    beatDurationMs: number,
    beatIndex: number,
  ): void => {
    const palette = currentProduction?.story.palette ?? realNextProduction?.story.palette
    if (!palette) return
    const revisionProduction = buildRevisionProduction(images, palette)
    if (!revisionProduction) return
    pendingProductionAfterRevisionCycle = realNextProduction
    revisionCycleActive = true
    root.dataset.revisionCycleActive = 'true'
    // Le sidebar laterali (testo/storia a sinistra, galleria raster a
    // destra) spariscono per tutta la Riattivazione — riappaiono da sole
    // quando la produzione normale riprende (segnalato dal Capo Supremo).
    window.clearTimeout(storyPanelTimerId)
    storyPanelTimerId = 0
    storyElement.style.transition = 'opacity 600ms ease'
    storyElement.style.opacity = '0'
    rasterMonitor.style.transition = 'opacity 600ms ease'
    rasterMonitor.style.opacity = '0'
    revisionCycleActiveUntil = performance.now() +
      revisionProduction.story.frames.reduce((total, frame) => total + frame.durationMs, 0)
    setBrainRevisionBoost(true)
    brainLog('pipeline', 'riattivazione iniziata', {
      fonte: 'memoria stabile della sessione',
      stories: new Set(images.map((image) => image.storyId)).size,
      imagesPerLap: images.length,
      totalFrames: revisionProduction.story.frames.length,
    })
    startProduction(revisionProduction, beatDurationMs, beatIndex)
  }

  const requestRevisionCycleAtBoundary = (
    realNextProduction: BrainProduction | null,
    beatDurationMs: number,
    beatIndex: number,
  ): boolean => {
    if (revisionCycleActive || !currentProduction) return false
    // Immagini nuove pronte: si va a quelle, nessuna Riattivazione di
    // immagini vecchie (disp. Capo Supremo, 2026-11-06). La terna resta
    // fissata per le Riattivazioni successive.
    if (realNextProduction) {
      rememberCompletedStory(currentProduction)
      return false
    }
    const completedStoryId = currentProduction.story.id
    if (completedStoryId.startsWith('revision:')) return false
    if (completedStoryId === revisionCycleCompletedForStoryId) return false
    if (!rememberCompletedStory(currentProduction)) return false
    // Le `REVISION_CYCLE_RECENT_FULL_STORIES` storie più recenti restano
    // intere (la terna completa); oltre, solo le migliori
    // `REVISION_CYCLE_OLDER_STORY_IMAGE_COUNT` per qualità di generazione —
    // un ricordo più lontano si sfoltisce, non torna sempre integrale
    // (disp. Capo Supremo 2026-09-17).
    const priorSelections = revisionSessionMemory.selectionsBefore(completedStoryId)
    const firstOlderIndex = Math.max(0, priorSelections.length - REVISION_CYCLE_RECENT_FULL_STORIES)
    const previousImages = priorSelections.flatMap((entry, index) =>
      index < firstOlderIndex
        ? selectRevisionStoryImages(
            entry.images.map((image) => ({
              value: image,
              frameIndex: image.frameIndex,
              renderMode: image.renderMode,
            })),
            REVISION_CYCLE_OLDER_STORY_IMAGE_COUNT,
          )
        : entry.images,
    )
    // La prima storia crea la prima terna ma non ha ancora un passato da
    // riattivare. Dalla seconda chiusura il ciclo parte sempre.
    if (previousImages.length === 0) return false
    revisionCycleCompletedForStoryId = completedStoryId
    beginRevisionCycle(previousImages, realNextProduction, beatDurationMs, beatIndex)
    return true
  }

  // All'avvio la prima storia non interrompe il giro di costellazione in
  // corso: parte quando il giro finisce (durata 5/15/25 s).
  const startOrDeferFirstProduction = (production: BrainProduction) => {
    if (constellationRunning && constellationBoot) {
      if (
        constellationPendingProduction &&
        constellationPendingProduction.story.id !== production.story.id
      ) {
        nextProduction ??= production
        return
      }
      if (!constellationPendingProduction) {
        brainLog('constellation', 'prima storia pronta; parte alla fine del giro', {
          storyId: production.story.id,
        })
      }
      constellationPendingProduction = production
      return
    }
    // Una storia finita durante VARCO DOMINA aspetta il ritorno nella rete.
    if (dominaCycle.isActive()) {
      nextProduction ??= production
      return
    }
    startProduction(production)
  }

  const advanceToNextProduction = (
    readyNextProduction: BrainProduction,
    beatDurationMs: number,
    beatIndex: number,
  ): void => {
    startProduction(readyNextProduction, beatDurationMs, beatIndex)
  }

  // ---------------------------------------------------------------------

  const generateStoryBatch = async (targetCount: number) => {
    await modelCacheReady
    await loadBrainRenderingConfig()
    applySurfaceConfig()
    const missingCount = Math.max(0, targetCount - storyQueue.length)
    if (missingCount === 0) return
    if (currentProduction) {
      const retainImageModel = shouldRetainImageModelBetweenStories(
        BRAIN_CONFIG.retainImageModelBetweenStories,
        latestPayload?.settings?.lowPowerMode === true,
      )
      if (retainImageModel) {
        brainLog('pipeline', 'sessioni immagini mantenute residenti fra storie', {
          currentStoryId: currentProduction.story.id,
          imageModelRetainedDuringDisplay: true,
          lowPowerMode: false,
          experiment: 'retain-image-model-between-stories',
        })
      } else {
        const releaseStartedAt = performance.now()
        brainLog(
          'pipeline',
          'passaggio GPU tra storie: rilascio il modello immagini prima dell’AI testuale',
          {
            currentStoryId: currentProduction.story.id,
            imageModelRetainedDuringDisplay: true,
            lowPowerMode: latestPayload?.settings?.lowPowerMode === true,
          },
        )
        await psychedel.releaseImageModel()
        await new Promise<void>((resolve) => window.setTimeout(
          resolve,
          BRAIN_CONFIG.interStoryGpuHandoffMs,
        ))
        brainLog('pipeline', 'memoria GPU pronta per la storia successiva', {
          currentStoryId: currentProduction.story.id,
          handoffMs: Math.round(performance.now() - releaseStartedAt),
          imageModelReloadSource: 'cache locale',
        })
      }
    }
    const maximumAttempts = Math.max(2, missingCount * 2)
    let attempts = 0
    brainLog('pipeline', 'ciclo associazioni narrative avviato', {
      requestedStories: missingCount,
      queuedStories: storyQueue.length,
    })
    storyAi ??= new BrainAiClient()
    brainTranslator ??= new BrainTranslator(storyAi, {
      translateInputs: true,
      translateUi: false,
    })
    try {
      while (
        !destroyed &&
        storyQueue.length < targetCount &&
        attempts < maximumAttempts
      ) {
        attempts += 1
        await loadBrainPhrases()
        const previousStory = recentStories.at(-1) ?? null
        const continuityPhrase = nextContinuityPhrase
        const onlineSourceText = pendingOnlinePhrases.shift() ?? null
        // PIANO-051 (disp. Capo Supremo 2026-10-19): ogni riga è un episodio
        // di quattro immagini; nessuna riga ripetuta fra episodi.
        try {
          const coscienza = new CoscienzaOnirica(
            storyAi,
            brainTranslator,
          )
          const consciousnessInfluence = await requestConsciousnessInfluence(
            currentProduction?.story ?? null,
          )
          // «Questo sogno» ripristinato com'era (disp. Capo Supremo
          // 2026-10-19): scatta solo fra storie della base curata e passa
          // ancora dal percorso storico (DEP-002) finché non si decide come
          // renderlo compatibile con gli episodi da una riga.
          const sessionSynthesis =
            onlineSourceText === null &&
            dreamMemoryBuffer.length > 0 &&
            ordinaryStoriesSinceSynthesis >= nextSessionSynthesisAt
          const synthesizedMemo: SessionMemo | null = sessionSynthesis
            ? sampleDistributedDreamMemo(dreamMemoryBuffer)
            : null
          let story: BrainProduction['story']
          if (synthesizedMemo) {
            const windowCount = Math.max(
              1,
              BRAIN_CONFIG.phraseSampleMaxCount - synthesizedMemo.length,
            )
            const windowResult = sampleBrainPhraseWindow(phraseCursor, windowCount)
            phraseCursor = windowResult.nextCursor
            const phrases = [...windowResult.phrases, ...synthesizedMemo]
            brainLog('pipeline', 'nuova finestra della base curata inviata a CoscienzaOnirica', {
              batchAttempt: attempts,
              windowPhrases: windowResult.phrases,
              continuityPhrase,
              previousStoryId: previousStory?.title ?? null,
              sessionMemo,
              sessionSynthesis,
              ordinaryStoriesSinceSynthesis,
              nextSessionSynthesisAt,
              phrases,
            })
            story = await coscienza.generate(phrases, recentStories, {
              sessionMemo: sessionMemo ?? undefined,
              sessionSynthesis,
              continuitySeed: continuityPhrase,
              recentBridges,
              consciousnessInfluence,
            })
            // Solo «Questo sogno» (DEP-002): una storia senza prompt per
            // fotogramma passa la descrizione. Gli episodi hanno sempre il
            // prompt di ogni fase (`storyFromLine`).
            try {
              const promptsFromOriginalStory = story.frames.map(
                (frame) => frame.imagePrompt?.trim() || null,
              )
              if (promptsFromOriginalStory.every(
                (prompt): prompt is string => prompt !== null,
              )) {
                brainLog(
                  'psichedel',
                  'uso diretto dei fotogrammi inglesi originali della storia AI',
                  {
                    storyId: story.id,
                    effectivePrompts: promptsFromOriginalStory,
                    roundTripTranslation: false,
                    manipulation: false,
                  },
                )
              } else {
                story.frames.forEach((frame) => {
                  frame.imagePrompt = frame.description
                })
                brainLog(
                  'psichedel',
                  'descrizioni inglesi riusate senza una seconda traduzione',
                  {
                    storyId: story.id,
                    effectivePrompts: story.frames.map(
                      (frame) => frame.imagePrompt,
                    ),
                    roundTripTranslation: false,
                    manipulation: false,
                  },
                )
              }
            } catch (visualPlanError) {
              if (destroyed) throw visualPlanError
              brainWarn(
                'psichedel',
                'traduzione letterale non disponibile; passo la descrizione originale senza modificarla',
                {
                  storyId: story.id,
                  error: visualPlanError,
                },
              )
            }
          } else {
            let line: string
            if (onlineSourceText !== null) {
              // Legata alla sola riga che precede (disp. Capo Supremo
              // 2026-10-19). È il solo contesto esterno all'episodio e
              // serve a scrivere la Soglia, non le fasi.
              line = await coscienza.rewritePublicPhrase(
                onlineSourceText,
                brainPhrasesBeforeCursor(phraseCursor, 1),
              )
              insertOnlinePhraseIntoSessionSequence(line)
              brainLog('pipeline', 'storia dedicata a un input online', {
                batchAttempt: attempts,
                previousStoryId: previousStory?.title ?? null,
                original: onlineSourceText.slice(0, 200),
                line,
              })
            } else {
              const windowResult = sampleBrainPhraseWindow(phraseCursor, 1)
              phraseCursor = windowResult.nextCursor
              line = windowResult.phrases[0]
              brainLog('pipeline', 'nuova riga della base curata inviata a CoscienzaOnirica', {
                batchAttempt: attempts,
                line,
                previousStoryId: previousStory?.title ?? null,
              })
            }
            story = await coscienza.generateEpisode(line, { consciousnessInfluence })
          }
          story.onlineSourceText = onlineSourceText
          // Ordinale = storie realmente PRODOTTE + in coda + questa. Prima
          // contava ogni `coscienza.generate` riuscita: nei loop di errore
          // (`unaligned accesses`, log reali) ogni tentativo scartato faceva
          // avanzare il contatore, e la storia da 22 step cadeva sempre dentro
          // un tentativo destinato a fallire — non si realizzava mai.
          const ordinal =
            producedStoryCount + storyQueue.length + (pendingStory ? 1 : 0) + 1
          story.storyOrdinal = ordinal
          if (ordinal % NESTED_ZOOM_STORY_PERIOD === 0) {
            story.nestedZoomStory = true
            story.denoisingStepsOverride = NESTED_ZOOM_DENOISING_STEPS
            brainLog('pipeline', 'storia speciale HYPNOTIC ZOOM ANNIDATO', {
              storyId: story.id,
              nestedZoomStory: true,
              storyOrdinal: story.storyOrdinal,
              denoisingSteps: NESTED_ZOOM_DENOISING_STEPS,
            })
          }
          nextContinuityPhrase = story.bridge
          recentBridges = story.bridge
            ? [...recentBridges, story.bridge].slice(
                -BRAIN_CONFIG.storyMemoryCount,
              )
            : recentBridges
          // Le storie ordinarie entrano nella memoria lunga subito; il
          // residuo di una storia dedicata a un input online entra invece
          // solo alla messa in onda, in startProduction — vedi lì.
          if (onlineSourceText === null) {
            pushDreamMemoryEntry(dreamMemoryBuffer, buildDreamMemorySummary(story))
          }
          if (sessionSynthesis && synthesizedMemo) {
            sessionMemo = synthesizedMemo
            ordinaryStoriesSinceSynthesis = 0
            nextSessionSynthesisAt = selectSessionSynthesisInterval()
            brainLog('memoria', 'storia periodica “Questo sogno” completata', {
              storyId: story.id,
              nextSessionSynthesisAt,
              sessionMemo,
            })
          } else {
            ordinaryStoriesSinceSynthesis += 1
          }
          story.sessionMemo = sessionMemo ?? undefined
          brainLog(
            'memoria',
            'memo aggiornato localmente senza occupare il modello narrativo',
            { storyId: story.id, sessionMemo, dreamMemoryBufferSize: dreamMemoryBuffer.length },
          )
          rememberStory(story, sessionMemo ?? [])
          storyQueue.push(story)
          recentStories = [
            ...recentStories,
            {
              title: story.title,
              synopsis: story.synopsis,
            },
          ].slice(-BRAIN_CONFIG.storyMemoryCount)
          brainLog('pipeline', 'nuova storia inserita nel buffer narrativo', {
            id: story.id,
            title: story.title,
            synopsis: story.synopsis,
            incomingBridge: story.continuityPhrase,
            outgoingBridge: story.bridge,
            sourcePhrases: story.sourcePhrases,
            queueLength: storyQueue.length,
            targetCount,
          })
          if (!currentProduction && storyQueue.length === 1) {
            setDreamMonitor(story, undefined, undefined, 'SINTESI IMMAGINI > IN CODA')
          }
        } catch (error) {
          if (destroyed) throw error
          if (error instanceof BrainAiInfrastructureError) throw error
          brainWarn('pipeline', 'associazione narrativa rifiutata; provo nuove frasi', {
            batchAttempt: attempts,
            error,
          })
        }
      }
    } finally {
      if (destroyed) {
        storyAi?.destroy()
        storyAi = null
        brainTranslator = null
      }
      brainLog('pipeline', 'ciclo associazioni narrative completato', {
        generatedStories: storyQueue.length,
        targetCount,
        attempts,
        textModelSessionRetained: !destroyed,
      })
      await new Promise<void>((resolve) => window.setTimeout(resolve, 100))
    }
    if (storyQueue.length === 0) {
      throw new Error('CoscienzaOnirica non ha inserito storie nel buffer narrativo')
    }
  }

  const generateNext = async () => {
    // Ciclo di Revisione (PIANO-034): durante la rielaborazione la
    // generazione è sospesa del tutto, non solo allungata — il budget GPU
    // liberato va alla qualità visiva. Riprende da sola non appena il
    // ciclo termina (vedi `advanceTimeline`).
    // ANIMATRONIX, come la Riattivazione, sospende del tutto la generazione
    // (log reali 2026-09-23/24: story-LLM e denoising SD partivano DENTRO la
    // fase e la facevano laggare). Riprende dal confine di storia successivo.
    if (
      destroyed || generating || nextProduction ||
      // Nel vecchio neurone (Riattivazione dentro STORY CONSTELLATION) la
      // generazione continua: si resta lì finché la storia nuova è pronta.
      (revisionCycleActive && !constellationFlowEnabled()) ||
      animatronixRunning ||
      // VARCO DOMINA (nota §8): nessuna nuova generazione né righe consumate
      // dall'ingresso fino al ritorno nella rete.
      dominaHoldsGeneration() ||
      // STORY CONSTELLATION con una storia già pronta: la GPU resta alla
      // navigazione (i fermi del denoising erano gli scatti, log 2026-11-06).
      (constellationRunning && (constellationPendingProduction !== null || nextProduction !== null))
    ) return
    const cooldownRemainingMs =
      nextGenerationAllowedAt - performance.now()
    if (cooldownRemainingMs > 0) {
      if (generationCooldownTimerId === 0) {
        generationCooldownTimerId = window.setTimeout(() => {
          generationCooldownTimerId = 0
          void generateNext()
        }, cooldownRemainingMs)
        brainLog('pipeline', 'attesa prima del refill distribuito', {
          refillStartsInMs: Math.round(cooldownRemainingMs),
          targetInMs: Math.max(
            0,
            Math.round(nextGenerationTargetAt - performance.now()),
          ),
          imageModelRetained: true,
        })
      }
      return
    }
    window.clearTimeout(generationCooldownTimerId)
    generationCooldownTimerId = 0
    window.clearTimeout(retryTimerId)
    retryTimerId = 0
    generating = true
    brainPerformanceMetrics.setGeneration(true)
    const productionStartedAt = performance.now()
    const hardDeadlineAt =
      productionStartedAt + BRAIN_CONFIG.nextStoryHardDeadlineMs
    const productionDeadlineAt =
      currentProduction && nextGenerationTargetAt > productionStartedAt
        ? Math.min(hardDeadlineAt, nextGenerationTargetAt)
        : hardDeadlineAt
    setStatus(currentProduction ? 'rendering+generation' : 'generation')
    try {
      let story = pendingStory
      let progressiveProduction: BrainProduction | null = null
      let progressiveReadyFrames = 0
      const progressiveScenes = new Map<number, BrainProduction['scenes'][number]>()
      if (!story) {
        await generateStoryBatch(
          currentProduction ? BRAIN_CONFIG.storyQueueTarget : 1,
        )
        story = storyQueue.shift() ?? null
        if (!story) throw new Error('Buffer narrativo vuoto dopo la generazione')
        pendingStory = story
        brainLog('pipeline', 'storia conservata; avvio Psichedel', {
          id: story.id,
          title: story.title,
          synopsis: story.synopsis,
          frames: story.frames,
          remainingStories: storyQueue.length,
        })
        if (!currentProduction) {
          setDreamMonitor(story, undefined, undefined, 'SINTESI IMMAGINI > ATTIVA')
        }
      } else {
        brainLog('pipeline', 'nuovo tentativo Psichedel sulla storia conservata', {
          id: story.id,
          title: story.title,
        })
      }
      await storyAi?.releaseAllModels()
      const generateScenes = (signal: AbortSignal) => {
        void signal
        return psychedel.generate(
          story,
          productionDeadlineAt,
          (scene, sceneIndex) => {
          progressiveScenes.set(sceneIndex, scene)
          progressiveReadyFrames = progressiveScenes.size
          if (!progressiveProduction) {
            // Due immagini reali sono sufficienti per mettere in moto il
            // sogno. Le altre posizioni usano temporaneamente una delle due
            // immagini già validate e vengono sostituite appena pronte.
            if (progressiveScenes.size < 2) return
            const readyScenes = [...progressiveScenes.entries()]
              .sort(([left], [right]) => left - right)
              .map(([, readyScene]) => readyScene)
            const previousScenes = currentProduction?.scenes ?? readyScenes
            progressiveProduction = {
              story,
              scenes: story.frames.map((frame, index) => {
                const provisional =
                  progressiveScenes.get(index) ??
                  readyScenes[index % readyScenes.length] ??
                  previousScenes[index % previousScenes.length]
                return {
                  frameId: frame.id,
                  description: `${frame.title}: ${frame.description}`,
                  svg: provisional.svg,
                  raster: provisional.raster,
                }
              }),
            }
            progressiveCandidate = progressiveProduction
            const startRenderingImmediately =
              shouldActivateProgressiveImageBuffer(Boolean(currentProduction))
            if (startRenderingImmediately) {
              startOrDeferFirstProduction(progressiveProduction)
            }
            brainLog('pipeline', 'refill progressivo preparato dopo due fotogrammi AI', {
              storyId: story.id,
              readyFrames: progressiveScenes.size,
              reusedFrames: progressiveProduction.scenes.length - progressiveScenes.size,
              startRenderingImmediately,
              currentBufferRetainedUntilComplete: !startRenderingImmediately,
            })
          }
          progressiveProduction.scenes[sceneIndex] = scene
          if (currentProduction?.story.id === story.id) {
            currentProduction.scenes[sceneIndex] = scene
          }
          brainLog('pipeline', 'fotogramma nuovo inserito progressivamente nel renderer', {
            storyId: story.id,
            frameIndex: sceneIndex,
            completedFrames: progressiveReadyFrames,
            totalFrames: story.frames.length,
          })
          },
          () => performance.now() < thermalScheduler.getSnapshot().longFrameBlockedUntil,
          latestPayload?.settings?.childSafetyNegativePromptEnabled !== false,
          latestPayload?.settings?.blockExplicitImages === true,
        )
      }
      const scenes = BRAIN_CONFIG.offlineGenerationEnabled
        ? await offlineWindow.run(generateScenes) ?? []
        : await generateScenes(new AbortController().signal)
      if (destroyed) return
      if (!isCompleteBrainImageBuffer(
        scenes.length,
        BRAIN_CONFIG.renderFrameCount,
      )) {
        throw new Error(
          `Buffer immagini incompleto: ${scenes.length}/${BRAIN_CONFIG.renderFrameCount}`,
        )
      }
      const productionCompletedAt = performance.now()
      const rendererMode = latestPayload?.settings?.brainRendererMode ?? 'manual'
      const refillWindow = calculateNextStoryRefillWindowForMode(
        productionCompletedAt,
        rendererMode,
      )
      nextGenerationAllowedAt = refillWindow.startsAt
      nextGenerationTargetAt = refillWindow.targetAt
      brainLog(
        'pipeline',
        'buffer corrente mantenuto durante il refill distribuito',
        {
          storyId: story.id,
          imageBufferSize: scenes.length,
          refillStartsInMs: Math.max(
            0,
            Math.round(nextGenerationAllowedAt - performance.now()),
          ),
          nextStoryTargetInMs: Math.max(
            0,
            Math.round(nextGenerationTargetAt - performance.now()),
          ),
        },
      )
      const production: BrainProduction = {
        story,
        scenes,
      }
      pendingStory = null
      producedStoryCount += 1
      generationFailures.delete(story.id)
      retryAttempt = 0
      brainLog('pipeline', 'produzione completa', {
        storyId: story.id,
        frames: story.frames.length,
        images: scenes.length,
        imageBufferSize: scenes.length,
        durationMs: Math.round(performance.now() - productionStartedAt),
        refillStartDelayMs:
          refillWindow.startsAt - productionCompletedAt,
        nextStoryTargetMs: refillWindow.targetAt - productionCompletedAt,
        rendererMode,
        hardDeadlineMs: BRAIN_CONFIG.nextStoryHardDeadlineMs,
      })
      if (progressiveCandidate?.story.id === story.id) progressiveCandidate = null
      if (!currentProduction) {
        startOrDeferFirstProduction(production)
      } else if (currentProduction.story.id === story.id) {
        currentProduction.scenes = scenes
      } else {
        nextProduction = production
        brainLog('pipeline', 'storia successiva inserita nel buffer', {
          id: story.id,
          title: story.title,
        })
      }
    } catch (error) {
      if (destroyed) return
      brainWarn('pipeline', 'errore imprevisto nella generazione', error)
      if (
        error instanceof PsychedelInfrastructureError ||
        error instanceof BrainAiInfrastructureError
      ) {
        if (error instanceof BrainAiInfrastructureError) {
          brainWarn(
            'pipeline',
            'errore AI con sessioni immagini residenti; libero il modello prima del retry',
          )
          await psychedel.releaseImageModel()
        }
        scheduleGenerationRetry(true)
        return
      }
      if (pendingStory) {
        const failures = (generationFailures.get(pendingStory.id) ?? 0) + 1
        generationFailures.set(pendingStory.id, failures)
        if (failures >= 3) {
          const discardedStory = pendingStory
          pendingStory = null
          generationFailures.delete(discardedStory.id)
          await psychedel.discard(discardedStory.id)
          brainWarn('pipeline', 'storia scartata dopo tre cicli immagini non validi; genero una nuova storia', {
            id: discardedStory.id,
            title: discardedStory.title,
          })
        }
      }
      scheduleGenerationRetry(false)
    } finally {
      generating = false
      brainPerformanceMetrics.setGeneration(false)
      if (!destroyed && currentProduction) {
        setStatus('rendering')
        if (!nextProduction && retryTimerId === 0) {
          window.setTimeout(() => void generateNext(), 0)
        }
      }
    }
  }

  const completeStoryBoundary = (beatDurationMs: number, beatIndex: number) => {
    if (!currentProduction) return
    // La chiusura della storia fissa la terna e, dalla seconda storia in poi,
    // avvia subito la memoria cronologica delle storie precedenti.
    if (requestRevisionCycleAtBoundary(
      nextProduction,
      beatDurationMs,
      beatIndex,
    )) return
    if (nextProduction) {
      brainLog('pipeline', 'storia terminata; morphing SVG verso la storia successiva', {
        storyId: currentProduction.story.id,
        nextStoryId: nextProduction.story.id,
      })
      fastEntryPending = true
      advanceToNextProduction(nextProduction, beatDurationMs, beatIndex)
      return
    }
    brainLog('pipeline', 'storia terminata; riciclo le immagini mentre attendo', {
      storyId: currentProduction.story.id,
      pendingStoryId: pendingStory?.id ?? null,
      generationActive: generating,
    })
    recycleCurrentStoryFrame(beatDurationMs, beatIndex)
    if (generating) setStatus('rendering+generation')
    if (!generating) void generateNext()
  }

  const prepareAnimatronix = async (production: BrainProduction) => {
    const storyId = production.story.id
    if (
      latestPayload?.settings?.animatronixEnabled !== true ||
      storyId.startsWith('revision:') ||
      animatronixPreparingStoryId === storyId ||
      animatronixPrepared?.storyId === storyId
    ) {
      return
    }
    animatronixPreparingStoryId = storyId
    const rasters: Blob[] = []
    for (const frame of production.story.frames) {
      const raster =
        production.scenes.find((scene) => scene.frameId === frame.id)?.raster ??
        rasterPreviewBlobs.get(`${storyId}:${frame.id}`)
      if (raster) rasters.push(raster)
    }
    if (rasters.length < 2) return
    const prepared = await Promise.all(rasters.map(prepareAnimatronixRaster))
    await attachMorphFlows(prepared)
    if (destroyed) {
      for (const item of prepared) item.bitmap?.close?.()
      return
    }
    animatronixPrepared = { storyId, rasters: prepared }
    // Shader e texture pronti prima del confine: `start` non deve compilare
    // né caricare nulla sul main thread (era il blocco di inizio fase).
    animatronixStage.warmUp(prepared)
  }

  const beginAnimatronixIfEnabled = (production: BrainProduction): boolean => {
    const storyId = production.story.id
    if (
      latestPayload?.settings?.animatronixEnabled !== true ||
      storyId.startsWith('revision:') ||
      animatronixHandledStoryId === storyId
    ) {
      return false
    }
    animatronixHandledStoryId = storyId
    const prepared = animatronixPrepared
    if (!prepared || prepared.storyId !== storyId) {
      brainWarn('animatronix', 'raster non pronti alla chiusura; fase saltata', { storyId })
      return false
    }
    const regime: AnimatronixRegime =
      lastSentPerceptionState?.regime ?? 'unresolved'
    const structures = prepared.rasters.map((raster) => raster.structure)
    let plan = planAnimatronix({
      storyId,
      structures,
      regime,
      cursor: animatronixCursor,
      avoidHighSalience: animatronixAvoidHighSalience,
    })
    // HYPNOTIC ZOOM ANNIDATO (disp. Capo Supremo, 2026-09-22): forza i primi
    // due segmenti a zoomare nel dettaglio (A→A1→B, B→B1→C); il quarto resta
    // la grammatica ordinaria (ECO/uscita). FAILURE del brief: se il
    // dettaglio non è leggibile su A o B, `applyNestedZoomTargets` lascia il
    // piano ordinario invariato e riporta il motivo, mai una sequenza
    // annidata incompleta.
    const nestedZoom = production.story.nestedZoomStory === true
      ? applyNestedZoomTargets(plan, structures)
      : null
    if (nestedZoom) plan = nestedZoom.plan
    // Visibilità a schermo (disp. Capo Supremo, 2026-09-23: "non viene mai
    // generato, controlla, poi scrivilo a schermo tra log"): un messaggio
    // dedicato, ben distinguibile dal log generico "fase ANIMATRONIX
    // avviata" sotto — compare nel monitor di processo (`processHeader`/
    // `processBody`, testo del messaggio in maiuscolo).
    if (nestedZoom?.fallbackReason) {
      brainWarn('animatronix', 'HYPNOTIC ZOOM ANNIDATO saltato', {
        storyId,
        storyOrdinal: production.story.storyOrdinal ?? null,
        fallbackReason: nestedZoom.fallbackReason,
      })
    } else if (nestedZoom) {
      brainLog('animatronix', 'HYPNOTIC ZOOM ANNIDATO in corso', {
        storyId,
        storyOrdinal: production.story.storyOrdinal ?? null,
        targetA: nestedZoom.targetA,
        targetB: nestedZoom.targetB,
      })
    }
    animatronixCursor = plan.nextCursor
    animatronixAvoidHighSalience = plan.usedHighSalience
    animatronixPrepared = null
    animatronixPreparingStoryId = null
    if (!animatronixStage.start(plan, prepared.rasters)) {
      for (const raster of prepared.rasters) raster.bitmap?.close?.()
      brainWarn('animatronix', 'WebGL2 non disponibile o raster non decodificati; fase saltata', {
        storyId,
      })
      return false
    }
    animatronixRunning = true
    animatronixLastNow = null
    // GPU libera per lo shader ANIMATRONIX (disp. Capo Supremo,
    // 2026-09-24): nessuna nuova inferenza SD parte finché la fase non è
    // conclusa. Non interrompe un'inferenza già in corso, solo blocca la
    // prossima — coerente con la pipeline in background che genera già le
    // storie in anticipo.
    thermalScheduler.setInferenceHold(true)
    brainLog('animatronix', 'fase ANIMATRONIX avviata', {
      storyId,
      regime,
      principals: plan.principals,
      grammars: plan.segments.map((segment) => segment.primary),
      transitions: plan.segments.map((segment) => segment.transition),
      totalMs: Math.round(plan.totalMs),
      ...(nestedZoom
        ? {
            nestedZoomStory: true,
            storyOrdinal: production.story.storyOrdinal ?? null,
            denoisingSteps: production.story.denoisingStepsOverride ?? null,
            targetA: nestedZoom.targetA,
            targetB: nestedZoom.targetB,
            transitionAtoB: plan.segments[0]?.transition ?? null,
            transitionBtoC: plan.segments[1]?.transition ?? null,
            fallbackReason: nestedZoom.fallbackReason,
          }
        : {}),
    })
    return true
  }

  const constellationRasterBlob = (production: BrainProduction, which: 'first' | 'last') => {
    const frames = production.story.frames
    const frame = which === 'first' ? frames[0] : frames[frames.length - 1]
    if (!frame) return production.scenes[0]?.raster
    return (
      production.scenes.find((scene) => scene.frameId === frame.id)?.raster ??
      rasterPreviewBlobs.get(`${production.story.id}:${frame.id}`)
    )
  }

  const prepareConstellationClosing = async (production: BrainProduction) => {
    const storyId = production.story.id
    if (
      latestPayload?.settings?.storyConstellationEnabled !== true ||
      storyId.startsWith('revision:') ||
      constellationClosingPreparingId === storyId
    ) {
      return
    }
    constellationClosingPreparingId = storyId
    const raster = await prepareConstellationRaster(constellationRasterBlob(production, 'last'))
    if (destroyed) {
      raster?.bitmap.close()
      return
    }
    constellationClosing?.raster?.bitmap.close()
    constellationClosing = { storyId, raster }
  }

  const beginConstellationIfEnabled = (production: BrainProduction): boolean => {
    const storyId = production.story.id
    if (
      latestPayload?.settings?.storyConstellationEnabled !== true ||
      constellationUnavailable ||
      storyId.startsWith('revision:') ||
      constellationHandledStoryId === storyId
    ) {
      return false
    }
    constellationHandledStoryId = storyId
    constellationEntryKind = null
    const closingRaster =
      constellationClosing?.storyId === storyId ? constellationClosing.raster : null
    if (constellationClosing?.storyId === storyId) constellationClosing = null
    constellationTargetStoryId = null
    if (!constellationStage.start({ closedStoryId: storyId, closingRaster })) {
      constellationUnavailable = true
      brainWarn('constellation', 'WebGL non disponibile; STORY CONSTELLATION saltata', { storyId })
      return false
    }
    constellationRunning = true
    constellationBoot = false
    brainLog('constellation', 'uscita dalla storia nella costellazione', {
      storyId,
      closingRaster: closingRaster !== null,
      nextStoryReady: nextProduction !== null,
    })
    // Si cercano altre storie: la generazione deve andare avanti.
    if (!generating && !nextProduction) window.setTimeout(() => void generateNext(), 0)
    return true
  }

  const startBootConstellation = () => {
    constellationTargetStoryId = null
    if (!constellationStage.start({ closedStoryId: null, closingRaster: null })) {
      constellationUnavailable = true
      constellationRunning = false
      constellationBoot = false
      brainWarn('constellation', 'WebGL non disponibile; STORY CONSTELLATION saltata all\'avvio')
      return
    }
    constellationRunning = true
    constellationBoot = true
    brainLog('constellation', 'STORY CONSTELLATION all\'avvio, senza raster')
  }

  let sidebarsHiddenForNode = false
  const setSidebarsHiddenForNode = (hidden: boolean) => {
    if (hidden === sidebarsHiddenForNode) return
    sidebarsHiddenForNode = hidden
    const visibility = hidden ? 'hidden' : ''
    storyElement.style.visibility = visibility
    processDock.style.visibility = visibility
    rasterMonitor.style.visibility = visibility
  }

  const constellationFlowEnabled = () =>
    latestPayload?.settings?.storyConstellationEnabled === true && !constellationUnavailable

  // Storia in cui entrare: completa, oppure in generazione con almeno due
  // immagini pronte. Mai quella già in onda.
  const readyEntryProduction = (): BrainProduction | null => {
    if (constellationBoot) return constellationPendingProduction
    if (nextProduction) return nextProduction
    if (progressiveCandidate && progressiveCandidate.story.id !== currentProduction?.story.id) {
      return progressiveCandidate
    }
    return null
  }

  // Uscita dal vecchio neurone (Riattivazione o ricircolo) verso la storia
  // nuova: la Riattivazione si chiude, l'immagine a schermo diventa la
  // soglia d'uscita, poi la camera cerca il nodo della storia nuova.
  const leaveOldNeuron = () => {
    if (!currentProduction) return
    if (revisionCycleActive) {
      revisionCycleActive = false
      root.dataset.revisionCycleActive = 'false'
      setBrainRevisionBoost(false)
      rasterMonitor.style.transition = 'opacity 600ms ease'
      rasterMonitor.style.opacity = '0.546'
      pendingProductionAfterRevisionCycle = null
    }
    recyclingStoryFrames = false
    const leaving = currentProduction
    const blob =
      leaving.scenes[frameIndex]?.raster ??
      rasterPreviewBlobs.get(`${leaving.story.id}:${leaving.story.frames[frameIndex]?.id}`)
    constellationRunning = true
    constellationBoot = false
    constellationTargetStoryId = null
    constellationEntryKind = null
    brainLog('constellation', 'storia nuova pronta; esco dal vecchio neurone', {
      fromStoryId: leaving.story.id,
    })
    void prepareConstellationRaster(blob).then((raster) => {
      if (destroyed) {
        raster?.bitmap.close()
        return
      }
      if (!constellationStage.start({ closedStoryId: leaving.story.id, closingRaster: raster })) {
        constellationUnavailable = true
        constellationRunning = false
        const ready = readyEntryProduction()
        if (ready) startProduction(ready)
      }
    })
  }

  // --- VARCO DOMINA (PIANO-067) -----------------------------------------

  const dominaHoldsGeneration = () => {
    const phase = dominaCycle.phase()
    return phase !== 'off' && phase !== 'return'
  }

  const applyDominaInferenceHold = () => {
    // Composta con le sospensioni già esistenti (ANIMATRONIX, costellazione).
    thermalScheduler.setInferenceHold(animatronixRunning || constellationGpuHold || dominaHoldsGeneration())
  }

  const defaultRhythm = (): BrainRhythmState => options.rhythmSource?.() ?? {
    active: false,
    beat: false,
    beatIndex: 0,
    beatPhase: 0,
    musicalPosition: 0,
    beatPulse: 0,
    kickEnvelope: 0,
    beatDurationMs: 500,
    bandTransients: SILENT_BANDS,
  }

  // Renderer in DOMINA come nella storia (disp. Capo Supremo 2026-11-28):
  // ogni quattro foto sono una storia di quattro fotogrammi; fra una foto e
  // l'altra il selettore avanza come fra i fotogrammi, a ogni quarta foto
  // riparte un mazzo nuovo.
  const dominaStoryId = (index: number) => `domina:${dominaEntryCount}:${Math.floor(index / 4)}`
  const advanceDominaRenderer = (index: number) => {
    const settings = latestPayload?.settings
    if (index === 0) return
    if (index % 4 === 0) {
      brainRendererSelector.beginStory(dominaStoryId(index), settings)
    } else if (settings?.brainRendererMode === 'story-cycle') {
      brainRendererSelector.advanceStoryRenderer(dominaStoryId(index), settings, performance.now())
    }
    if (settings) {
      brainLog('domina', 'renderer della foto', {
        index,
        rendererId: brainRendererSelector.resolve(settings, performance.now()),
      })
    }
  }

  const createDominaPhotoTrack = (): DominaTrack =>
    createDominaTrack(root, dominaLibrary, {
      createHost: (container, scene, photo, getImageSources, index) => {
        advanceDominaRenderer(index)
        return createBrainRendererHost(
          container,
          brainRendererRegistry,
          {
            scene,
            raster: photo.raster,
            palette: photo.palette,
            printMode: 'living-ink',
            getImageSources,
            getVectorScene: async () => {
              const source = getImageSources().find((candidate) => candidate.role === 'current')
              if (!source) throw new Error('Fotografia corrente assente per Vector Morph')
              return brainVectorSceneCache.get(source)
            },
            frameEnergy: 0.5,
            frameIndex: index % 4,
            frameCount: 4,
            frameRenderMode: undefined,
          },
          (settings, now) => brainRendererSelector.resolve(settings, now),
          latestPayload?.settings
            ? brainRendererSelector.resolve(latestPayload.settings, performance.now())
            : 'print2d',
          () => false,
          (id, settings, now) => brainRendererSelector.reportRendererFailure(id, settings, now),
          getBioRegime,
          () => brainRendererSelector.eligibleRenderers(),
        )
      },
      frameTiming: (beatDurationMs, pattern) => {
        const base = calculateBrainFrameTiming(beatDurationMs, getBrainRenderingConfig().timing.frameDurationMs, pattern, false)
        // Foto di DOMINA: comparsa più lunga, casuale 10–15 s.
        const transitionMs = pickDominaPhotoTransitionMs(beatDurationMs)
        return { ...base, transitionMs, totalMs: Math.max(base.totalMs, transitionMs + base.holdMs) }
      },
      pickPattern: (previous) => selectBrainFrameMorphPattern(previous),
      smootherstep,
    })

  const beginDominaReturn = () => {
    brainLog('domina', 'uscita da DOMINA; ritorno nella rete neurale', {
      entry: dominaEntryCount,
      nextStoryReady: nextProduction !== null || constellationPendingProduction !== null,
    })
        // La rete torna a essere il luogo di orientamento fra le storie (brief
    // §20–21): nessuna storia ripresa, la camera cerca la prossima.
    constellationTargetStoryId = null
    constellationEntryKind = null
    if (constellationStage.start({ closedStoryId: null, closingRaster: null })) {
      constellationRunning = true
      constellationBoot = currentProduction === null
      dominaReturnWandering = currentProduction !== null
      // All'avvio la rete entra solo nella storia «in attesa»: una storia
      // finita durante DOMINA diventa quella.
      if (constellationBoot && !constellationPendingProduction && nextProduction) {
        constellationPendingProduction = nextProduction
        nextProduction = null
      }
    } else {
      brainWarn('domina', 'rete neurale non disponibile al ritorno; riprende il ciclo ordinario')
    }
    // Il ciclo generativo riparte al ritorno nella rete (nota §8).
    applyDominaInferenceHold()
    brainLog('domina', 'worker narrativo riattivato', { generating, nextStoryReady: nextProduction !== null })
    if (!generating && !nextProduction) window.setTimeout(() => void generateNext(), 0)
  }

  const finishDomina = () => {
    dominaTrack?.destroy()
    dominaTrack = null
    dominaHud?.destroy()
    dominaHud = null
    dominaLastNow = null
    brainLog('domina', 'dimensione DOMINA chiusa; ciclo ordinario', {
      entry: dominaEntryCount,
      wandering: constellationStage.isBusy(),
    })
    if (!constellationStage.isBusy()) {
      // Senza rete: la storia pronta parte, altrimenti si ricicla l'ultima.
      const ready = nextProduction
      if (ready) startProduction(ready)
      else if (currentProduction) recycleCurrentStoryFrame()
    }
  }

  const onDominaPhase = (phase: DominaPhase, rhythm: BrainRhythmState) => {
    brainLog('domina', `fase ${phase}`, { entry: dominaEntryCount })
    if (phase === 'emergence') {
      constellationStage.endVarco()
      currentFrameRenderMode = undefined
      brainRendererSelector.beginStory(dominaStoryId(0), latestPayload?.settings)
      const track = createDominaPhotoTrack()
      dominaTrack = track
      brainLog('domina', 'inizio riaffioramento', { photos: dominaLibrary.size() })
      void track.begin(rhythm.beatDurationMs).then((ok) => {
        if (ok || dominaTrack !== track) return
        brainWarn('domina', 'nessuna fotografia utilizzabile; ritorno controllato nella rete')
        if (dominaCycle.forceReturn(performance.now())) onDominaPhase('return', defaultRhythm())
      })
    } else if (phase === 'domina') {
      brainLog('domina', 'riaffioramento concluso; piena presenza della memoria')
    } else if (phase === 'return') {
      beginDominaReturn()
    } else if (phase === 'off') {
      finishDomina()
    }
  }

  const requestDominaEntry = async () => {
    brainLog('domina', 'ingresso richiesto')
    const animatronixBusy = () => animatronixRunning || animatronixStage.isBusy()
    if (animatronixBusy()) {
      // Nota §14: ANIMATRONIX resta fuori da DOMINA; interromperlo non è disposto.
      brainWarn('domina', 'ingresso rifiutato: ANIMATRONIX in corso')
      return
    }
    dominaPreflight = true
    const check = await dominaLibrary.preflight()
    dominaPreflight = false
    if (destroyed) return
    if (!check.ok) {
      brainWarn('domina', 'VARCO DOMINA non aperto; resta il ciclo ordinario', { reason: check.reason })
      return
    }
    if (animatronixBusy()) {
      dominaLibrary.clear()
      brainWarn('domina', 'ingresso rifiutato: ANIMATRONIX in corso')
      return
    }
    if (!constellationStage.startVarco()) {
      dominaLibrary.clear()
      constellationTargetStoryId = null
      brainWarn('domina', 'VARCO DOMINA non aperto: WebGL non disponibile')
      return
    }
    // La Riattivazione in corso si chiude: la storia non verrà ripresa.
    if (revisionCycleActive) {
      revisionCycleActive = false
      root.dataset.revisionCycleActive = 'false'
      setBrainRevisionBoost(false)
      pendingProductionAfterRevisionCycle = null
    }
    constellationTargetStoryId = null
    constellationEntryKind = null
    dominaEntryCount += 1
    dominaReturnWandering = false
    dominaLastNow = null
    dominaCycle.toggle(performance.now())
    const date = dominaCycle.state(performance.now()).date
    dominaHud?.destroy()
    dominaHud = createDominaHud(root)
    dominaHud.setDate(DOMINA_DATE_OVERLAY_SUSPENDED ? null : date)
    applyDominaInferenceHold()
    brainLog('domina', 'VARCO DOMINA aperto', {
      entry: dominaEntryCount,
      destination: date,
      photos: check.count,
      worker: { generating, nextStoryReady: nextProduction !== null, inferenceHold: true },
      fromStoryId: currentProduction?.story.id ?? null,
    })
  }

  const toggleDomina = () => {
    if (destroyed) return
    if (dominaPreflight) {
      brainLog('domina', 'doppio D ignorato: verifica delle fotografie in corso')
      return
    }
    if (dominaCycle.phase() === 'off') {
      void requestDominaEntry()
      return
    }
    const result = dominaCycle.toggle(performance.now())
    if (result === 'exit') onDominaPhase('return', defaultRhythm())
    else brainLog('domina', 'doppio D ignorato durante l’attraversamento', { phase: dominaCycle.phase() })
  }

  // Un passo della dimensione per frame: le fasi avanzano solo qui.
  const updateDomina = (now: number, rhythm: BrainRhythmState, bands: BandEnergies) => {
    if (!dominaCycle.isActive()) return
    for (const entered of dominaCycle.step(now)) {
      if (entered === 'return') brainLog('domina', 'connessione spazio-temporale persa (conto alla rovescia a zero)')
      onDominaPhase(entered, rhythm)
    }
    if (!dominaCycle.isActive()) return
    const state = dominaCycle.state(now)
    const passage = DOMINA_PASSAGE_PHASES.includes(state.phase)
    dominaHud?.update({
      date: DOMINA_DATE_OVERLAY_SUSPENDED ? 'hidden'
        : state.phase === 'tunnel' ? 'right'
        : state.phase === 'emergence' || state.phase === 'domina' ? 'left'
          : 'hidden',
      passageElapsedMs: passage ? passageElapsedOf(state.phase, state.elapsedMs) : null,
      connectionRemainingMs: state.connectionRemainingMs,
    })
    const dt = dominaLastNow === null ? 0 : Math.min(100, Math.max(0, now - dominaLastNow))
    dominaLastNow = now
    if (state.phase !== 'return') setSidebarsHiddenForNode(state.phase !== 'glitch')
    if (constellationStage.isVarco()) {
      const rawEnergy = bands.low * 0.4 + bands.lowMid * 0.35 + bands.mid * 0.15 + bands.high * 0.1
      const sensitivityScale = latestPayload?.settings
        ? brainPresetMotionTuning(latestPayload.settings).movementScale
        : 1
      const perception = options.bioPerceptionSource?.()
      constellationStage.update(dt, now, {
        rhythm,
        energy: rawEnergy * sensitivityScale,
        regime: perception?.regime ?? 'unresolved',
        perceptualPressure: perception?.signals.perceptualPressure ?? 0,
        motionProfile: latestPayload?.settings?.motionProfile,
        lowPowerMode: latestPayload?.settings?.lowPowerMode === true,
        bands,
        movingAverages: latestPayload?.movingAverages,
        settings: latestPayload?.settings ?? null,
        varco: { phase: state.phase, progress: state.progress, elapsedMs: state.elapsedMs },
      })
    }
    if (dominaTrack && DOMINA_CYCLE[state.phase].showsPhotos) {
      dominaTrack.update({
        now,
        rhythm,
        bands,
        movingAverages: latestPayload?.movingAverages,
        settings: latestPayload?.settings ?? null,
        flash: {
          active: latestPayload?.flashActive === true,
          intensity: latestPayload?.flashIntensity ?? 0,
        },
        perception: options.bioPerceptionSource?.() ?? null,
        emergence: state.emergence,
        presence: state.phase === 'return' ? 1 - state.progress : 1,
        lowPowerMode: latestPayload?.settings?.lowPowerMode === true,
        // Stesse fonti del Varco Percettivo dei raster ordinari (render()).
        resourcePressure: imageInferenceActive || performance.now() < visualPressurePulseUntil,
      })
      if (dominaTrack.exhausted() && dominaCycle.forceReturn(now)) {
        brainWarn('domina', 'materiale fotografico esaurito; ritorno controllato nella rete')
        onDominaPhase('return', rhythm)
      }
    }
  }

  const advanceTimeline = (
    now: number,
    rhythmActive: boolean,
    onBeat: boolean,
    beatPhase: number,
    beatDurationMs: number,
    beatIndex: number,
  ) => {
    if (!currentProduction) return
    if (constellationRunning) return
    if (
      constellationFlowEnabled() &&
      (recyclingStoryFrames || revisionCycleActive) &&
      !animatronixRunning &&
      !animatronixStage.isBusy() &&
      readyEntryProduction()
    ) {
      leaveOldNeuron()
      return
    }
    // Storia pronta mentre si ricicla in attesa: si parte SUBITO dal primo
    // fotogramma, senza aspettare la fine del fotogramma ricircolato né un
    // beat (disp. Capo Supremo, 2026-09-24) — salvo ANIMATRONIX, che non si
    // interrompe. La Riattivazione invece cede alla storia nuova dopo
    // l'immagine in corso (disp. Capo Supremo, 2026-11-06, più sotto).
    if (
      recyclingStoryFrames &&
      nextProduction &&
      !revisionCycleActive &&
      !animatronixRunning &&
      !animatronixStage.isBusy() &&
      !storyCycleCompletionReported
    ) {
      if (requestRevisionCycleAtBoundary(nextProduction, beatDurationMs, beatIndex)) return
      brainLog('pipeline', 'nuova storia pronta; parto subito dal primo fotogramma', {
        previousStoryId: currentProduction.story.id,
        nextStoryId: nextProduction.story.id,
      })
      fastEntryPending = true
      advanceToNextProduction(nextProduction, beatDurationMs, beatIndex)
      return
    }
    if (!rhythmActive) return
    if (storyCycleCompletionReported) return
    if (animatronixRunning) return
    if (revisionCycleActive) {
      // Materiale nuovo pronto (disp. Capo Supremo, 2026-11-06): la
      // sequenza di immagini vecchie si interrompe subito, al primo beat, e
      // si morpha rapidamente dall'immagine a schermo verso la storia nuova.
      const readyNewProduction = pendingProductionAfterRevisionCycle ?? nextProduction
      const revisionBeatAligned = onBeat || beatPhase <= 0.07 || beatPhase >= 0.93
      const interruptForNewStory =
        readyNewProduction !== null && revisionBeatAligned
      if (now >= revisionCycleActiveUntil || interruptForNewStory) {
        revisionCycleActive = false
        root.dataset.revisionCycleActive = 'false'
        setBrainRevisionBoost(false)
        // Riappaiono: `setDreamMonitor` per la produzione ripresa richiama
        // `showStoryPanelFor` a breve, ora che il guard sopra è disattivo —
        // la galleria raster va invece ripristinata esplicitamente, non ha
        // un trigger naturale successivo (Riattivazione non genera nuove
        // anteprime).
        rasterMonitor.style.transition = 'opacity 600ms ease'
        rasterMonitor.style.opacity = '0.546'
        // Storia già pronta nel frattempo (log reali: pronta alle 17:48:00,
        // Riattivazione finita alle 17:49:41, e per altri 2 minuti continuava
        // a girare la storia sintetica): si parte subito da lei.
        const resumedProduction = pendingProductionAfterRevisionCycle ?? nextProduction
        pendingProductionAfterRevisionCycle = null
        brainLog('pipeline', 'riattivazione conclusa; generazione ripresa', {
          storyId: currentProduction.story.id,
          interruptedForNewStory: interruptForNewStory,
          revisionFrameIndex: frameIndex,
          revisionFrameCount: currentProduction.story.frames.length,
        })
        if (resumedProduction) {
          fastEntryPending = interruptForNewStory
          startProduction(resumedProduction, beatDurationMs, beatIndex)
        } else {
          void generateNext()
        }
        return
      }
      // Mentre il ciclo è attivo i fotogrammi della storia sintetica
      // avanzano con la stessa logica sotto (boost già impostato altrove):
      // nessuna eccezione al di fuori del controllo di uscita sopra.
    }
    const frame =
      currentProduction.story.frames[frameIndex]
    if (!frame) return
    const elapsed = now - frameStartedAt
    if (elapsed < activeFrameTiming.totalMs) return
    const beatAligned = onBeat || beatPhase <= 0.07 || beatPhase >= 0.93
    const rendererSettings = latestPayload?.settings
    const storyCycle = rendererSettings?.brainRendererMode === 'story-cycle'
    if (!beatAligned && storyCycle) return
    if (!beatAligned && elapsed < activeFrameTiming.totalMs + 2_000) return
    if (recyclingStoryFrames) {
      // La chiusura della storia resta l'unica autorità: la Riattivazione può
      // entrare anche mentre la storia successiva non è ancora pronta.
      if (requestRevisionCycleAtBoundary(
        nextProduction,
        beatDurationMs,
        beatIndex,
      )) return
      if (nextProduction) {
        brainLog('pipeline', 'nuova storia pronta; uscita dal ricircolo leggero', {
          previousStoryId: currentProduction.story.id,
          nextStoryId: nextProduction.story.id,
        })
        fastEntryPending = true
        advanceToNextProduction(nextProduction, beatDurationMs, beatIndex)
        return
      }
      const waitingRendererChanged = rendererSettings &&
        brainRendererSelector.advanceWaitingRenderer(rendererSettings, now)
      if (waitingRendererChanged) {
        brainLog('pipeline', 'renderer casuale avanzato durante l’attesa', {
          storyId: currentProduction.story.id,
          rendererId: brainRendererSelector.resolve(rendererSettings, now),
          rendererOrder: 'waiting-random-without-replacement',
        })
      }
      recycleCurrentStoryFrame(beatDurationMs, beatIndex)
      if (!generating) void generateNext()
      return
    }
    if (
      frameIndex < currentProduction.story.frames.length - 1
    ) {
      if (
        rendererSettings?.brainRendererMode === 'story-cycle' &&
        brainRendererSelector.advanceStoryRenderer(
          currentProduction.story.id,
          rendererSettings,
          now,
        )
      ) {
        completedStoryRendererPasses += 1
        brainLog('pipeline', 'renderer casuale assegnato al prossimo fotogramma', {
          storyId: currentProduction.story.id,
          nextFrameIndex: frameIndex + 1,
          rendererId: brainRendererSelector.resolve(rendererSettings, now),
          rendererOrder: 'random-without-replacement',
        })
      }
      applyFrame(frameIndex + 1, beatDurationMs, beatIndex)
      if (frameIndex === currentProduction.story.frames.length - 1) {
        void prepareAnimatronix(currentProduction)
        void prepareConstellationClosing(currentProduction)
      }
      if (!generating && !nextProduction) {
        window.setTimeout(() => void generateNext(), 0)
      }
      return
    }
    // Dentro il neurone di una storia ancora in generazione si resta fino a
    // storia completa: si ricomincia dal suo primo fotogramma, che intanto
    // si riempie delle immagini nuove.
    if (
      constellationFlowEnabled() &&
      generating &&
      progressiveCandidate?.story.id === currentProduction.story.id
    ) {
      brainLog('constellation', 'storia ancora in generazione; resto nel suo neurone', {
        storyId: currentProduction.story.id,
      })
      applyFrame(0, beatDurationMs, beatIndex)
      return
    }
    // La terna appartiene al confine della storia, quindi viene fissata prima
    // anche dell'eventuale interludio 80/20. Alla ripresa, la richiesta del
    // ciclo ritrova la stessa associazione e non esegue una riselezione.
    rememberCompletedStory(currentProduction)
    if (
      storyCycle &&
      rendererSettings?.alternateBrainWithMorphing === true &&
      options.onStoryCycleComplete &&
      !storyCycleInterludeCompleted
    ) {
      storyCycleCompletionReported = true
      const completion = {
        storyId: currentProduction.story.id,
        brainDurationMs: Math.max(0, now - storyStartedAt),
        rendererPasses: completedStoryRendererPasses + 1,
      }
      brainLog('pipeline', 'storia Brain completa; interludio morphing autorizzato', completion)
      options.onStoryCycleComplete(completion)
      return
    }
    // ANIMATRONIX precede la Riattivazione: ordine fissato dal Capo Supremo
    // (ANIMATRONIX → Riattivazione → storia successiva).
    // Un'inferenza SD già in corso non si può interrompere: si tiene l'ultimo
    // fotogramma (i renderer continuano a muoversi) finché la GPU non è
    // libera, al massimo 15s, invece di partire con ANIMATRONIX sopra un
    // denoising (log reali: fino a 13s di inferenza sotto la fase).
    if (
      latestPayload?.settings?.animatronixEnabled === true &&
      animatronixHandledStoryId !== currentProduction.story.id &&
      animatronixPrepared?.storyId === currentProduction.story.id &&
      thermalScheduler.getSnapshot().inferenceActive
    ) {
      animatronixWaitStartedAt ??= now
      if (now - animatronixWaitStartedAt < 15_000) return
    }
    animatronixWaitStartedAt = null
    if (beginAnimatronixIfEnabled(currentProduction)) return
    if (beginConstellationIfEnabled(currentProduction)) return
    completeStoryBoundary(beatDurationMs, beatIndex)
  }

  const render = (now: number) => {
    rafId = requestAnimationFrame(render)
    if (destroyed) return
    thermalScheduler.recordFrame(now)
    brainPerformanceMetrics.recordOutputRaf(now)
    const bands = latestPayload?.bandEnergies ?? SILENT_BANDS
    const rhythm = options.rhythmSource?.() ?? {
      active: false,
      beat: false,
      beatIndex: 0,
      beatPhase: 0,
      musicalPosition: 0,
      beatPulse: 0,
      kickEnvelope: 0,
      beatDurationMs: 500,
      bandTransients: SILENT_BANDS,
    }
    if (rhythm.active === true && silenceStartedAt !== null) {
      const silenceDuration = Math.max(0, now - silenceStartedAt)
      frameStartedAt += silenceDuration
      transitionStartedAt += silenceDuration
      silenceStartedAt = null
    } else if (rhythm.active !== true && silenceStartedAt === null) {
      silenceStartedAt = now
    }
    const rhythmicNow = silenceStartedAt ?? now
    const motionState = consciousnessMotionLayer.update(
      rhythm,
      rhythmicNow,
      latestPayload?.settings?.lowPowerMode === true,
      // Mai una nuova attivazione durante ANIMATRONIX o Riattivazione
      // (disp. Capo Supremo, 2026-09-22).
      !animatronixRunning &&
        !animatronixStage.isBusy() &&
        !constellationStage.isBusy() &&
        !revisionCycleActive &&
        !dominaCycle.isActive() &&
        !dominaPreflight &&
        performance.now() >= animatronixQuietUntil,
    )
    if (motionState.active && consciousnessMotionPausedAt === null) {
      consciousnessMotionPausedAt = rhythmicNow
      // Varco Percettivo (nome condiviso con la Direzione VJ, vedi
      // `brainRendererHost.ts`): lo stesso flash+glitch+mix che maschera
      // il carico GPU segnala anche qui — il fronte di salita del moto di
      // coscienza congela la timeline della storia esattamente come un
      // vero stallo, merita lo stesso segnale, non uno nuovo.
      visualPressurePulseUntil = Math.max(
        visualPressurePulseUntil,
        performance.now() + VISUAL_PRESSURE_PULSE_MS,
      )
    }
    if (motionState.completedPauseMs > 0) {
      frameStartedAt += motionState.completedPauseMs
      transitionStartedAt += motionState.completedPauseMs
      consciousnessMotionPausedAt = null
      brainLog('coscienza', 'moto concluso; rotazione Brain ripresa', {
        pauseMs: Math.round(motionState.completedPauseMs),
      })
    }
    const timelineNow = consciousnessMotionPausedAt ?? rhythmicNow
    updateDomina(now, rhythm, bands)
    if (animatronixStage.isBusy()) {
      const dt = animatronixLastNow === null
        ? 0
        : Math.min(100, Math.max(0, now - animatronixLastNow))
      animatronixLastNow = now
      // Sensibilità (disp. Capo Supremo, 2026-09-23): ANIMATRONIX era l'unico
      // renderer Brain scollegato dallo slider globale. Stesso
      // `movementScale` già usato per Vector Morph/altri renderer via
      // `brainPresetMotionTuning` — non una taratura nuova, la stessa scala
      // di sensibilità esistente applicata anche qui.
      // Bande pesate (disp. Capo Supremo 2026-11-10, seguire di più la
      // musica): low e lowMid portano il corpo, mid e high restano dettaglio
      // secondario come vuole il Check Beatmatch.
      const rawEnergy = bands.low * 0.4 + bands.lowMid * 0.35 + bands.mid * 0.15 + bands.high * 0.1
      const sensitivityScale = latestPayload?.settings
        ? brainPresetMotionTuning(latestPayload.settings).movementScale
        : 1
      const finished = animatronixStage.update(dt, {
        active: rhythm.active === true,
        energy: rawEnergy * sensitivityScale,
        kick: rhythm.kickEnvelope,
      })
      if (finished) {
        animatronixRunning = false
        animatronixQuietUntil = performance.now() + 6_000
        thermalScheduler.setInferenceHold(false)
        brainLog('animatronix', 'fase ANIMATRONIX conclusa; riprende il confine di storia')
        // STORIA → ANIMATRONIX → STORY CONSTELLATION → STORIA (brief §40).
        if (!currentProduction || !beginConstellationIfEnabled(currentProduction)) {
          completeStoryBoundary(rhythm.beatDurationMs, rhythm.beatIndex)
        }
      }
    }
    const constellationEnabled =
      latestPayload?.settings?.storyConstellationEnabled === true && !constellationUnavailable
    if (
      constellationEnabled &&
      !currentProduction &&
      !constellationStage.isBusy() &&
      !constellationPendingProduction &&
      !dominaCycle.isActive()
    ) {
      startBootConstellation()
    }
    // GPU libera per la costellazione quando la storia in cui entrare è già
    // pronta: nessuna nuova inferenza parte finché non si entra nel nodo.
    // Se invece la storia si sta ancora generando, la generazione continua
    // (senza di essa non ci sarebbe un nodo in cui entrare).
    const constellationNeedsGpu =
      constellationRunning &&
      (constellationBoot ? constellationPendingProduction !== null : nextProduction !== null)
    if (constellationNeedsGpu !== constellationGpuHold) {
      constellationGpuHold = constellationNeedsGpu
      if (!animatronixRunning) thermalScheduler.setInferenceHold(constellationNeedsGpu || dominaHoldsGeneration())
      if (!constellationNeedsGpu && !generating && !nextProduction && currentProduction) {
        window.setTimeout(() => void generateNext(), 0)
      }
    }
    if (!constellationStage.isBusy() && !dominaCycle.isActive()) setSidebarsHiddenForNode(false)
    // Durante il viaggio di VARCO DOMINA lo stage è guidato da `updateDomina`.
    if (constellationStage.isBusy() && !constellationStage.isVarco()) {
      // Storia pronta: il suo nodo diventa il target, con la prima immagine
      // come materia della soglia d'ingresso.
      const candidate = constellationRunning ? readyEntryProduction() : null
      if (candidate && constellationTargetStoryId !== candidate.story.id) {
        const targetId = candidate.story.id
        constellationTargetStoryId = targetId
        void prepareConstellationRaster(constellationRasterBlob(candidate, 'first')).then((raster) => {
          if (destroyed || constellationTargetStoryId !== targetId) {
            raster?.bitmap.close()
            return
          }
          if (constellationStage.setTarget(targetId, raster)) {
            constellationEntryKind = 'new'
            brainLog('constellation', 'storia pronta; la camera cerca il suo nodo', {
              storyId: targetId,
              raster: raster !== null,
            })
          }
        })
      } else if (
        !candidate &&
        constellationRunning &&
        !constellationBoot &&
        !dominaReturnWandering &&
        currentProduction &&
        constellationEntryKind === null &&
        constellationTargetStoryId === null &&
        constellationStage.awaitingTarget()
      ) {
        // Giro finito, nessuna storia pronta: si entra in un vecchio neurone,
        // quello della storia appena vissuta, e lì gira la Riattivazione.
        const old = currentProduction
        const oldKey = old.story.id
        constellationTargetStoryId = `old:${oldKey}`
        void prepareConstellationRaster(constellationRasterBlob(old, 'first')).then((raster) => {
          if (destroyed || constellationTargetStoryId !== `old:${oldKey}`) {
            raster?.bitmap.close()
            return
          }
          if (constellationStage.setTarget(oldKey, raster, { revisit: true })) {
            constellationEntryKind = 'old'
            brainLog('constellation', 'nessuna storia pronta; entro in un vecchio neurone', {
              storyId: oldKey,
            })
          }
        })
      }
      const dt = constellationLastNow === null
        ? 0
        : Math.min(100, Math.max(0, now - constellationLastNow))
      constellationLastNow = now
      // Bande pesate (disp. Capo Supremo 2026-11-10, seguire di più la
      // musica): low e lowMid portano il corpo, mid e high restano dettaglio
      // secondario come vuole il Check Beatmatch.
      const rawEnergy = bands.low * 0.4 + bands.lowMid * 0.35 + bands.mid * 0.15 + bands.high * 0.1
      const sensitivityScale = latestPayload?.settings
        ? brainPresetMotionTuning(latestPayload.settings).movementScale
        : 1
      const perception = options.bioPerceptionSource?.()
      const event = constellationStage.update(dt, now, {
        rhythm,
        energy: rawEnergy * sensitivityScale,
        regime: perception?.regime ?? 'unresolved',
        perceptualPressure: perception?.signals.perceptualPressure ?? 0,
        motionProfile: latestPayload?.settings?.motionProfile,
        lowPowerMode: latestPayload?.settings?.lowPowerMode === true,
        bands,
        movingAverages: latestPayload?.movingAverages,
        settings: latestPayload?.settings ?? null,
      })
      // Dentro i nodi le sidebar si tolgono sempre (disp. Capo Supremo
      // 2026-11-11). `visibility`, non opacità: la loro opacità resta della
      // logica di storia/Riattivazione.
      setSidebarsHiddenForNode(constellationStage.isInsideNode())
      if (event === 'entered' && constellationRunning) {
        constellationRunning = false
        constellationTargetStoryId = null
        dominaReturnWandering = false
        if (constellationBoot) {
          constellationBoot = false
          const pending = constellationPendingProduction
          constellationPendingProduction = null
          brainLog('constellation', 'entrata nel nodo; parte la prima storia', {
            storyId: pending?.story.id ?? null,
          })
          if (pending) startProduction(pending, rhythm.beatDurationMs, rhythm.beatIndex)
        } else if (constellationEntryKind === 'old') {
          constellationEntryKind = null
          brainLog('constellation', 'dentro il vecchio neurone; Riattivazione')
          completeStoryBoundary(rhythm.beatDurationMs, rhythm.beatIndex)
          if (!generating && !nextProduction) window.setTimeout(() => void generateNext(), 0)
        } else {
          constellationEntryKind = null
          const entry = readyEntryProduction()
          brainLog('constellation', 'entrata nel nodo; parte la storia', {
            storyId: entry?.story.id ?? null,
            complete: entry !== null && entry === nextProduction,
          })
          if (entry) {
            fastEntryPending = true
            startProduction(entry, rhythm.beatDurationMs, rhythm.beatIndex)
          } else {
            completeStoryBoundary(rhythm.beatDurationMs, rhythm.beatIndex)
          }
          // Dentro il nodo c'è già la storia nuova: l'immagine della storia
          // chiusa non deve riaffiorare sotto la dissolvenza.
          if (outgoingSvg) {
            outgoingSvg.destroy()
            outgoingSvg = null
            transitionCounterpartShapes = []
          }
        }
      }
    } else {
      constellationLastNow = null
    }
    if (!motionState.active && !dominaCycle.isActive()) {
      advanceTimeline(
        timelineNow,
        rhythm.active === true,
        rhythm.beat,
        rhythm.beatPhase,
        rhythm.beatDurationMs,
        rhythm.beatIndex,
      )
    }
    const transition = smootherstep(
      (timelineNow - transitionStartedAt) / activeFrameTiming.transitionMs,
    )
    currentSvg?.setOpacity(outgoingSvg ? transition : 1)
    outgoingSvg?.setOpacity(1 - transition)
    // Impulso breve e dedicato (non la finestra lunga di backoff della
    // generazione, vedi `visualPressurePulseUntil` sopra): attiva il
    // passthrough leggero FilterPsiche+Psycho2D e il flash solo per
    // coprire il momento dello stallo, non per degradare la ricchezza
    // visiva di ogni renderer per 9-20s a ogni gap RAF.
    // `imageInferenceActive`: il Varco resta acceso per tutta la durata del
    // carico GPU reale. `visualPressurePulseUntil` continua a coprire gli
    // altri due inneschi a impulso (long-frame reattivo, moto di coscienza).
    // Esclusione dalla Riattivazione RIMOSSA (2026-09-22, disp. Capo
    // Supremo): l'ipotesi che il carico GPU durante la Riattivazione
    // riguardasse solo un fotogramma fuori scena si è rivelata sbagliata —
    // in pratica ci sono fasi di impegno GPU che laggano anche in
    // Riattivazione, e il Varco andava a coprirle. Rimesso finché non si
    // capiscono le ragioni di quel carico (indagine separata, successiva).
    // Sotto l'overlay ANIMATRONIX il passthrough/flash del Varco non si
    // vedrebbe ma costerebbe GPU: spento finché la fase copre lo schermo.
    const resourcePressureActive =
      !animatronixStage.isBusy() &&
      !constellationStage.isBusy() &&
      !dominaCycle.isActive() &&
      (imageInferenceActive || now < visualPressurePulseUntil)
    currentSvg?.setResourcePressure?.(resourcePressureActive)
    outgoingSvg?.setResourcePressure?.(resourcePressureActive)
    // PIANO-040 (brief §17.3): stato bio-percettivo, propagato solo quando
    // cambia davvero — `bioPerceptionSource` aggiorna il proprio riferimento
    // solo all'ingest di un nuovo campione audio (OutputApp.tsx), molto più
    // rado del RAF, quindi il confronto di identità qui basta a non chiamare
    // `setPerception` ad ogni fotogramma per nulla. Opzionale come
    // `capabilities`: i renderer che non lo implementano lo ignorano.
    const perceptionState = options.bioPerceptionSource?.()
    if (perceptionState && perceptionState !== lastSentPerceptionState) {
      currentSvg?.setPerception?.(perceptionState)
      outgoingSvg?.setPerception?.(perceptionState)
      lastSentPerceptionState = perceptionState
    }
    // Osservabilità (brief §10/§12, PIANO-040 Task 2.6): un solo log per
    // cambio di regime, non per fotogramma — un cambio di regime è per
    // costruzione un evento raro (isteresi a due letture separate da almeno
    // `mid`, §17), coerente con lo stile event-driven degli altri `brainLog`
    // di questo file. I cinque segnali grezzi accompagnano il log per poter
    // rileggere, a collaudo, con quali valori è avvenuta la transizione —
    // non serve un overlay dedicato per questo giro (nessuno rimane attivo
    // in produzione, regola in `agents.md`).
    if (perceptionState && perceptionState.regime !== lastLoggedBioRegime) {
      brainLog('perception', `regime bio-percettivo: ${perceptionState.regime}`, {
        previousRegime: lastLoggedBioRegime,
        // Chiusura Item 2 §3: il motivo del cambio, non solo il valore
        // d'arrivo. Per costruzione non può essere una deriva della mediana.
        reason: options.bioRegimeReasonSource?.() ?? null,
        signals: perceptionState.signals,
        activeRenderer: currentSvg?.element.dataset.activeRenderer,
      })
      lastLoggedBioRegime = perceptionState.regime
    }
    currentSvg?.setTransition(
      transition,
      'enter',
      transitionCounterpartShapes,
    )
    outgoingSvg?.setTransition(transition, 'exit')
    // Riattivazione (PIANO-034): "più morphing tra render e immagini, non
    // solo fadein/fadeout". Applicato SOLO qui (cambio fra un fotogramma
    // e il successivo, il livello meno frequente), non nel cambio
    // renderer interno di `brainRendererHost.ts`: lì la Riattivazione
    // alterna i renderer quasi ad ogni fotogramma tenuto, e sommare un
    // blend additivo ad ogni singolo micro-cambio si accumulava in un
    // effetto "tutto glitchato" (segnalato dal Capo Supremo) invece di
    // una fusione leggibile. Un solo cambio di blend mode, mai un filtro
    // ricalcolato per frame: costo trascurabile.
    if (outgoingSvg) {
      outgoingSvg.element.style.mixBlendMode = revisionCycleActive ? 'lighter' : 'normal'
      if (currentSvg) {
        currentSvg.element.style.mixBlendMode = revisionCycleActive ? 'lighter' : 'normal'
      }
    }
    if (transition >= 1 && outgoingSvg) {
      outgoingSvg.destroy()
      outgoingSvg = null
      transitionCounterpartShapes = []
    }

    // Mentre ANIMATRONIX copre lo schermo i renderer sotto restano fermi e
    // nascosti: la GPU serve solo allo shader della fase (disp. Capo
    // Supremo 2026-09-24: "animatronix deve avere risorse").
    // In DOMINA il presente resta nascosto e fermo: dal riaffioramento al
    // ritorno lo schermo appartiene alle foto (e poi alla rete).
    const dominaHidesPresent = dominaCycle.isActive() && dominaCycle.phase() !== 'glitch'
    const covering =
      animatronixStage.isCovering() || constellationStage.isCovering() || dominaHidesPresent
    if (covering !== animatronixCovering) {
      animatronixCovering = covering
      const visibility = covering ? 'hidden' : ''
      if (currentSvg) currentSvg.element.style.visibility = visibility
      if (outgoingSvg) outgoingSvg.element.style.visibility = visibility
    }
    if (latestPayload?.settings && !covering) {
      currentSvg?.update(
        bands,
        latestPayload.settings,
        now,
        rhythm,
        latestPayload.movingAverages,
        {
          active: latestPayload.flashActive,
          intensity: latestPayload.flashIntensity ?? 0,
        },
      )
      outgoingSvg?.update(
        bands,
        latestPayload.settings,
        now,
        rhythm,
        latestPayload.movingAverages,
        {
          active: latestPayload.flashActive,
          intensity: latestPayload.flashIntensity ?? 0,
        },
      )
    }
  }

  setStatus('generation')
  rafId = requestAnimationFrame(render)
  brainLog('pipeline', 'attesa produzione AI reale; nessun fotogramma simulato')
  void generateNext()

  return {
    setOpacity(opacity: number) {
      root.style.opacity = String(clamp01(opacity))
    },
    updateState(payload: VisualStatePayload) {
      const previousRendererMode = latestPayload?.settings?.brainRendererMode
      latestPayload = payload
      setBrainImageGenerationSettings(payload.settings)
      // Pannello «buffer grezzo» a destra: solo se attivato dal pannello.
      rasterMonitor.style.display = payload.settings?.showRawBufferMonitor === true ? '' : 'none'
      applyStoryPanelSetting(payload.settings?.showStoryPanel === true)
      const rendererMode = payload.settings?.brainRendererMode ?? 'manual'
      if (
        currentProduction &&
        previousRendererMode !== rendererMode
      ) {
        completedStoryRendererPasses = 0
        if (!nextProduction && !generating) {
          window.setTimeout(() => void generateNext(), 0)
        }
      }
      rememberBeginning(payload)
      updatePresentConsciousness(payload)
      thermalScheduler.setLowPowerMode(
        payload.settings?.lowPowerMode === true,
      )
      const receivedAt = performance.timeOrigin + performance.now()
      brainPerformanceMetrics.recordVisualPacket(
        payload.performanceTelemetry,
        receivedAt,
        performance.now(),
      )
    },
    toggleDomina() {
      toggleDomina()
    },
    resumeStoryCycleAfterInterlude() {
      if (!storyCycleCompletionReported) return
      storyCycleCompletionReported = false
      storyCycleInterludeCompleted = true
      brainLog('pipeline', 'interludio morphing concluso; ripresa del flusso Brain', {
        storyId: currentProduction?.story.id ?? null,
      })
    },
    destroy() {
      brainLog('pipeline', 'arresto Brain')
      destroyed = true
      brainPerformanceMetrics.setGeneration(false)
      brainPerformanceMetrics.setInference(false)
      brainPerformanceMetrics.report()
      thermalScheduler.destroy()
      unsubscribeProcessMonitor()
      unsubscribeOnlinePhrase()
      cancelAnimationFrame(rafId)
      window.clearTimeout(retryTimerId)
      window.clearTimeout(generationCooldownTimerId)
      window.clearTimeout(storyPanelTimerId)
      offlineWindow.abort()
      storyAi?.destroy()
      psychedel.destroy()
      consciousnessMotionLayer.destroy()
      animatronixStage.destroy()
      dominaTrack?.destroy()
      dominaHud?.destroy()
      dominaLibrary.clear()
      constellationStage.destroy()
      currentSvg?.destroy()
      outgoingSvg?.destroy()
      transitionCounterpartShapes = []
      revisionSessionMemory.clear()
      rasterPreviewBlobs.clear()
      print2dModes.clear()
      brainVectorSceneCache.clear()
      rasterList
        .querySelectorAll<HTMLImageElement>('img')
        .forEach((image) => {
          image.src = ''
        })
      for (const url of rasterUrls) URL.revokeObjectURL(url)
      rasterUrls.clear()
      root.remove()
    },
  }
}

// React Fast Refresh preserva gli effect di OutputApp. Un modulo Brain aggiornato
// non deve lasciare in esecuzione worker e controller della revisione precedente.
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    window.location.reload()
  })
}
