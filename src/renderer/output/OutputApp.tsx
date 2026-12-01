import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'
import {
  isMorphingAlgorithm,
  isMorphingAlgorithmEnabled,
  fallbackMorphingAlgorithm,
  type AppSettings,
  type MorphingAlgorithm,
  type MorphingTransitionState,
  type PublicSessionStatus,
  type VisualStatePayload,
} from '@shared/types'
import {
  buildMorphingInterludeDeck,
  morphingRotationCandidateFromSettings,
  type MorphingRotationCandidate,
} from '@shared/morphingRotation'
import { createVisualSurface } from './visualSurface'
import { createMorphingCanvas } from './morphingCanvas'
import { createBlackPanelMorphingCanvas } from './blackPanelMorphingCanvas'
import { createFluidLatticeMorphingCanvas } from './fluidLatticeMorphingCanvas'
import {
  createMorphingStructureBinding,
  type MorphingStructureBinding,
} from './morphingStructureBinding'
import { createDustVeilMorphingCanvas } from './dustVeilMorphingCanvas'
import { createEntitaMorphingCanvas } from './entitaMorphingCanvas'
import { createOndeGravitazionaliMorphingCanvas } from './ondeGravitazionaliMorphingCanvas'
import { createOniricMorphingCanvas } from './oniricMorphingCanvas'
import { createPsyHypMorphingCanvas } from './psyHypMorphingCanvas'
import { create2001MorphingCanvas } from './slitScanCanvas'
import {
  createBrainController,
  type BrainStoryCycleCompletion,
} from './brain/brainController'
import { OutputRhythmClock, type BrainRhythmState } from './brain/brainRhythm'
import {
  BrainBioPerceptionClock,
  type BrainBioPerceptionState,
  type BrainBioPressureTrend,
  type BrainBioRegime,
  type BrainBioRegimeDiagnostics,
  type BrainBioRegimeReason,
} from './brain/brainBioPerception'
import { BrainBioPerceptionExperimentalClock } from './brain/brainBioPerceptionExperimental'
import {
  calculateStoryMorphingInterludeMs,
  createAlternateBrainStorySettings,
  createAlternateMorphingSettings,
} from './brain/brainStoryAlternation'
import { brainLog } from './brain/brainLog'
import { isDominaKey } from '@shared/varcoDominaKey'

/** Lato più piccolo ancora leggibile da un telefono a distanza ravvicinata. */
const PUBLIC_SESSION_QR_SIZE_PX = 84

const BRAIN_RENDERER_LABELS: Record<string, string> = {
  print2d: 'Print2D',
  psycho2d: 'Psycho2D',
  'vector-morph': 'Vector Morph',
  'material-morph': 'Materia Morph',
  'filter-psiche': 'FilterPsiche',
  'bauhaus-morph': 'Bauhaus Morph',
  'dream-segmentation': 'Dream Segmentation',
  'glitch-morph': 'Glitch Morph',
  'fractal-spiral-degeneration': 'Fractal Spiral Degeneration',
  'cut-out': 'Cut-Out',
  'fluid-bind': 'Fluid Bind',
}

// PIANO-040: overlay diagnostico del livello bio-percettivo — solo
// formattazione per la lettura a schermo, nessuna logica.
const BIO_TREND_ARROWS: Record<BrainBioPressureTrend, string> = {
  rising: '↑',
  stable: '→',
  falling: '↓',
}

const BIO_AUDIO_MARKERS = {
  '1': 'PRESSURIZED',
  '2': 'DECOMPRESSION',
  '3': 'RESPIRO ALTO',
  '4': 'RESPIRO PROFONDO',
} as const

function formatBioSignal(value: number | undefined): string {
  return typeof value === 'number' ? value.toFixed(2) : '—'
}

// AUDIO-REGIMI-POSTCOLLAUDO-01: la forma direzionale è la traiettoria della
// pressione, separata da `reference.phase`; `diagnostics.transforming` la
// espone direttamente.
// Il livello (alto/profondo) usa mediana/dispersione come puro contesto
// (§6 del brief), con isteresi già applicata in `diagnostics.level`.
function formatBioRegimeDiagnostics(diagnostics: BrainBioRegimeDiagnostics | null): string {
  if (!diagnostics) return 'pressione: — | rif.: —\nblocco: dati non ancora disponibili'
  const referenceLabel = diagnostics.referencePressure.toFixed(2)
  const medianLabel = Number.isNaN(diagnostics.pressureMedian)
    ? '—'
    : diagnostics.pressureMedian.toFixed(2)
  const dispersionLabel = diagnostics.pressureDispersion.toFixed(2)
  const distanceLabel = `${diagnostics.pressureDistance >= 0 ? '+' : ''}${diagnostics.pressureDistance.toFixed(2)}`
  const trajectoryLabel = `${diagnostics.pressureTrajectoryDistance >= 0 ? '+' : ''}${diagnostics.pressureTrajectoryDistance.toFixed(2)}`
  const position = [
    `pressione ${diagnostics.currentPressure.toFixed(2)} | rif. ${referenceLabel}`,
    `Δrif ${distanceLabel} (memoria)`,
    `Δtraiettoria ${trajectoryLabel} ${BIO_TREND_ARROWS[diagnostics.pressureTrend]}`,
    `mediana ${medianLabel} (disp ${dispersionLabel}, contesto)`,
  ].join(' | ')
  const reasonLabel = ` [${diagnostics.regimeReason}]`
  if (diagnostics.silenceNearZero && !diagnostics.silenceAuthorized) {
    return `${position}\nblocco: silenzio non ancora confermato (${Math.round(diagnostics.silenceConfirmationProgress * 100)}%)`
  }
  if (diagnostics.silenceAuthorized) {
    return `${position}\nautorizzato: silenzio confermato${reasonLabel}`
  }
  if (diagnostics.transforming) {
    return `${position}\nin trasformazione — ${diagnostics.pressureTrend === 'falling' ? 'DECOMPRESSIONE' : 'PRESSURIZZAZIONE'}${reasonLabel}`
  }
  // Due condizioni DIVERSE, da distinguere a colpo d'occhio (chiusura Item 2,
  // condizione 1 della Direzione Visual):
  if (diagnostics.bootstrapping) {
    return `${position}\nBOOTSTRAP — regime non ancora calcolato: i due respiri non sono dichiarabili finché il riferimento non è affidabile${reasonLabel}`
  }
  if (diagnostics.levelIndeterminate) {
    return `${position}\nstasi strutturale — livello INDETERMINATO: nessun contrasto per dedurlo (normale alla prima stasi, può durare)${reasonLabel}`
  }
  return `${position}\nstasi strutturale — livello ${diagnostics.level ?? 'non ancora determinato'}${reasonLabel}`
}

// Nomi visibili (brief Visual "due assi", 2026-08-28, §2/§23; Item 3): gli id
// tecnici interni restano, ma overlay/documentazione/comunicazione artistica
// mostrano i nomi in chiaro — descrivono un processo o uno stato abitato, non
// l'enum. `unresolved` non ha un nome fisso: si sdoppia in BOOTSTRAP
// (riferimento non ancora affidabile) e STASI · LIVELLO INDETERMINATO
// (assestato ma senza contrasto), due condizioni che la Direzione Visual
// vuole distinte a colpo d'occhio (chiusura Item 2, condizione 1).
const BIO_REGIME_DISPLAY_NAMES: Record<BrainBioRegime, string> = {
  unresolved: 'NON RISOLTO',
  pressurized: 'PRESSURIZZAZIONE',
  decompression: 'DECOMPRESSIONE',
  'respiro-alto': 'RESPIRO ALTO',
  'respiro-profondo': 'RESPIRO PROFONDO',
}

function bioRegimeDisplayLabel(
  regime: BrainBioRegime,
  diagnostics: BrainBioRegimeDiagnostics | null,
): string {
  if (regime === 'unresolved') {
    if (diagnostics?.bootstrapping) return 'BOOTSTRAP'
    if (diagnostics?.levelIndeterminate) return 'STASI · LIVELLO INDETERMINATO'
  }
  return BIO_REGIME_DISPLAY_NAMES[regime]
}

const MORPHING_ALGO_LABELS: Record<string, string> = {
  liquid: 'Liquid Morphing',
  oniric: 'Oniric Morphing',
  'psy-hyp': 'PsyHyp Morphing',
  '2001': '2001 Slit-Scan',
  'black-panel-reveal': 'Black Panel Reveal',
  'fluid-lattice': 'Fluid Lattice Morph',
  'dust-veil': 'Dust Veil',
  entita: 'Entità',
  'onde-gravitazionali': 'Onde Gravitazionali',
}

type VisualFamily = MorphingAlgorithm | 'brain'

type MorphingController = {
  updateState: (state: VisualStatePayload) => void
  setOpacity?: (opacity: number) => void
  setTransitionState?: (transition: MorphingTransitionState | null) => void
  resumeStoryCycleAfterInterlude?: () => void
  toggleDomina?: () => void
  destroy: () => void
  __algo?: VisualFamily
  __key?: string
  __settings?: VisualStatePayload['settings']
  /** Tela principale dell'algoritmo, per il legame di struttura nei passaggi. */
  __canvas?: HTMLCanvasElement | null
}

type MorphingTransition = {
  from: MorphingController | null
  to: MorphingController | null
  durationMs: number
  active: boolean
  kind: MorphingTransitionState['kind']
  preserveFrom?: boolean
  visualElapsedMs: number
  lastVisualUpdateAt: number
  /** Legame di struttura fra i due morphing (passaggi `standard`). */
  binding?: MorphingStructureBinding | null
}

export function shouldApplyVisualChangeOnRhythm(
  currentKey: string,
  targetKey: string,
  rhythm: BrainRhythmState,
): boolean {
  if (currentKey === targetKey) return true
  if (rhythm.active !== true) return true
  return rhythm.beat || rhythm.beatPhase <= 0.07 || rhythm.beatPhase >= 0.93
}

// Raddoppiati (disp. Capo Supremo 2026-11-28: «aumenta il tempo di
// transizione»), per dare spazio al legame di struttura fra i due morphing.
const MORPHING_TRANSITION_MIN_MS = 9_000
const MORPHING_TRANSITION_MAX_MS = 15_000
const ENTER_2001_TRANSITION_MS = 3_600
const EXIT_2001_TRANSITION_MS = 3_800
const INTERNAL_2001_PRESET_TRANSITION_MS = 1_600

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value))
}

function smootherstep(x: number): number {
  const k = clamp01(x)
  return k * k * k * (k * (k * 6 - 15) + 10)
}

export function advanceVisualTransitionClock(
  elapsedMs: number,
  lastUpdateAt: number,
  now: number,
  durationMs: number,
): { elapsedMs: number; lastUpdateAt: number; progress: number } {
  const delta = Math.max(0, Math.min(50, now - lastUpdateAt))
  const nextElapsed = elapsedMs + delta
  return {
    elapsedMs: nextElapsed,
    lastUpdateAt: now,
    progress: smootherstep(nextElapsed / Math.max(1, durationMs)),
  }
}

function randomTransitionDuration(): number {
  return MORPHING_TRANSITION_MIN_MS + Math.random() * (MORPHING_TRANSITION_MAX_MS - MORPHING_TRANSITION_MIN_MS)
}

/**
 * Algoritmo effettivo: un algoritmo disattivato (oggi 2001 e Liquid) ripiega
 * sul primo attivo (`fallbackMorphingAlgorithm`, oggi Oniric).
 */
function activeMorphingAlgorithm(value: unknown): MorphingAlgorithm {
  return isMorphingAlgorithm(value) && isMorphingAlgorithmEnabled(value) ? value : fallbackMorphingAlgorithm()
}

function morphingKey(state: VisualStatePayload): string {
  if (!state.settings) return 'none'
  if (state.settings.useBrain) return 'brain:brain-default'
  if (!state.useMorphing) return 'none'
  const algo = activeMorphingAlgorithm(state.settings.morphingAlgorithm)
  return `${algo}:${state.settings.morphingPresetId}`
}

function morphingFamilyFromKey(key: string): VisualFamily | 'none' {
  if (key === 'none') return 'none'
  const family = key.split(':')[0]
  if (family === 'brain') return 'brain'
  return isMorphingAlgorithm(family) ? family : fallbackMorphingAlgorithm()
}

function visualModeActive(state: VisualStatePayload): boolean {
  return !!state.settings && (state.settings.useBrain === true || state.useMorphing === true)
}

function withVisualSettings(
  state: VisualStatePayload,
  settings: AppSettings,
): VisualStatePayload {
  return {
    ...state,
    useMorphing: settings.useMorphing,
    settings,
  }
}

function brainStoryState(state: VisualStatePayload): VisualStatePayload {
  if (!state.settings) return state
  return withVisualSettings(state, createAlternateBrainStorySettings(state.settings))
}

function transitionKind(fromKey: string, toKey: string): MorphingTransitionState['kind'] {
  const from = morphingFamilyFromKey(fromKey)
  const to = morphingFamilyFromKey(toKey)
  if (from === '2001' && to === '2001') return 'internal2001'
  if (from !== '2001' && to === '2001') return 'enter2001'
  if (from === '2001' && to !== '2001') return 'exit2001'
  return 'standard'
}

function createMorphingController(
  container: HTMLElement,
  state: VisualStatePayload,
  onBrainStoryCycleComplete?: (completion: BrainStoryCycleCompletion) => void,
  rhythmSource?: () => BrainRhythmState,
  bioPerceptionSource?: () => BrainBioPerceptionState,
  bioRegimeReasonSource?: () => BrainBioRegimeReason | null,
): MorphingController | null {
  if (!visualModeActive(state) || !state.settings) return null
  if (state.settings.useBrain) {
    const controller: MorphingController = createBrainController(container, {
      onStoryCycleComplete: onBrainStoryCycleComplete,
      rhythmSource,
      bioPerceptionSource,
      bioRegimeReasonSource,
    })
    controller.__algo = 'brain'
    controller.__key = morphingKey(state)
    controller.__settings = state.settings
    return controller
  }
  const algo = activeMorphingAlgorithm(state.settings.morphingAlgorithm)
  const canvasesBefore = new Set(container.querySelectorAll('canvas'))
  const controller: MorphingController =
    algo === 'oniric'
      ? createOniricMorphingCanvas(container, rhythmSource)
      : algo === 'psy-hyp'
        ? createPsyHypMorphingCanvas(container, rhythmSource)
        : algo === '2001'
          ? create2001MorphingCanvas(container, rhythmSource)
          : algo === 'black-panel-reveal'
            ? createBlackPanelMorphingCanvas(container, rhythmSource)
            : algo === 'fluid-lattice'
              ? createFluidLatticeMorphingCanvas(container, rhythmSource)
              : algo === 'dust-veil'
                ? createDustVeilMorphingCanvas(container, rhythmSource)
                : algo === 'entita'
                  ? createEntitaMorphingCanvas(container, rhythmSource, bioPerceptionSource)
                  : algo === 'onde-gravitazionali'
                    ? createOndeGravitazionaliMorphingCanvas(container, rhythmSource, bioPerceptionSource)
                    : createMorphingCanvas(container, rhythmSource)
  controller.__algo = algo
  controller.__key = morphingKey(state)
  controller.__settings = state.settings
  controller.__canvas = largestNewCanvas(container, canvasesBefore)
  return controller
}

function largestNewCanvas(container: HTMLElement, before: Set<HTMLCanvasElement>): HTMLCanvasElement | null {
  let best: HTMLCanvasElement | null = null
  container.querySelectorAll('canvas').forEach((canvas) => {
    if (before.has(canvas)) return
    if (!best || canvas.width * canvas.height > best.width * best.height) best = canvas
  })
  return best
}

function structureBindingFor(
  container: HTMLElement,
  kind: MorphingTransitionState['kind'],
  from: MorphingController | null,
  to: MorphingController | null,
): MorphingStructureBinding | null {
  if (kind !== 'standard' || !from?.__canvas || !to?.__canvas) return null
  if (from.__algo === 'brain' || to.__algo === 'brain') return null
  return createMorphingStructureBinding(container, from.__canvas, to.__canvas)
}

function beginMorphingTransition(
  container: HTMLElement,
  state: VisualStatePayload,
  from: MorphingController | null,
  onBrainStoryCycleComplete?: (completion: BrainStoryCycleCompletion) => void,
  preserveFrom = false,
  rhythmSource?: () => BrainRhythmState,
  bioPerceptionSource?: () => BrainBioPerceptionState,
  bioRegimeReasonSource?: () => BrainBioRegimeReason | null,
): MorphingTransition {
  const fromKey = from?.__key ?? 'none'
  const toKey = morphingKey(state)
  const kind = transitionKind(fromKey, toKey)
  const durationMs =
    kind === 'enter2001'
      ? ENTER_2001_TRANSITION_MS
      : kind === 'exit2001'
        ? EXIT_2001_TRANSITION_MS
        : kind === 'internal2001'
          ? INTERNAL_2001_PRESET_TRANSITION_MS
          : randomTransitionDuration()
  const to = createMorphingController(
    container,
    state,
    onBrainStoryCycleComplete,
    rhythmSource,
    bioPerceptionSource,
    bioRegimeReasonSource,
  )
  return {
    from,
    to,
    durationMs,
    active: true,
    kind,
    preserveFrom,
    visualElapsedMs: 0,
    lastVisualUpdateAt: performance.now(),
    binding: structureBindingFor(container, kind, from, to),
  }
}

function beginMorphingTransitionTo(
  state: VisualStatePayload,
  from: MorphingController,
  to: MorphingController,
): MorphingTransition {
  const kind = transitionKind(from.__key ?? 'none', to.__key ?? morphingKey(state))
  const durationMs =
    kind === 'enter2001'
      ? ENTER_2001_TRANSITION_MS
      : kind === 'exit2001'
        ? EXIT_2001_TRANSITION_MS
        : kind === 'internal2001'
          ? INTERNAL_2001_PRESET_TRANSITION_MS
          : randomTransitionDuration()
  return {
    from,
    to,
    durationMs,
    active: true,
    kind,
    visualElapsedMs: 0,
    lastVisualUpdateAt: performance.now(),
  }
}

function updateMorphingTransition(
  transition: MorphingTransition,
  state: VisualStatePayload,
  now = performance.now(),
): MorphingController | null {
  const clock = advanceVisualTransitionClock(
    transition.visualElapsedMs,
    transition.lastVisualUpdateAt,
    now,
    transition.durationMs,
  )
  transition.visualElapsedMs = clock.elapsedMs
  transition.lastVisualUpdateAt = clock.lastUpdateAt
  const progress = clock.progress
  if (transition.kind === 'enter2001') {
    transition.from?.setOpacity?.(1 - progress * 0.85)
    transition.to?.setOpacity?.(1)
    transition.to?.setTransitionState?.({ kind: 'enter2001', progress })
  } else if (transition.kind === 'exit2001') {
    transition.from?.setOpacity?.(1)
    transition.from?.setTransitionState?.({ kind: 'exit2001', progress })
    transition.to?.setOpacity?.(smootherstep(Math.max(0, (progress - 0.18) / 0.82)))
  } else if (transition.binding) {
    // A cede tardi, B prende il quadro tardi: in mezzo B esiste soprattutto
    // dentro le strutture di A, e poi A dentro quelle di B.
    transition.from?.setOpacity?.(1 - smootherstep((progress - 0.3) / 0.55))
    transition.to?.setOpacity?.(smootherstep((progress - 0.4) / 0.55))
    transition.binding.update(progress)
  } else {
    transition.from?.setOpacity?.(1 - progress)
    transition.to?.setOpacity?.(progress)
  }
  if (transition.from?.__settings) {
    transition.from.updateState({ ...state, useMorphing: true, settings: transition.from.__settings })
  }
  transition.to?.updateState(state)

  if (progress >= 1) {
    transition.binding?.destroy()
    transition.from?.setTransitionState?.(null)
    transition.to?.setTransitionState?.(null)
    if (!transition.preserveFrom) transition.from?.destroy()
    transition.to?.setOpacity?.(1)
    return transition.to
  }

  return null
}

export function OutputApp() {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const surfaceRef = useRef<ReturnType<typeof createVisualSurface> | null>(null)
  const morphingRef = useRef<MorphingController | null>(null)
  const morphingTransitionRef = useRef<MorphingTransition | null>(null)
  const previousBioRegimeRef = useRef<BrainBioRegime | null>(null)
  const bioRegimeFlashTimeoutRef = useRef<number | null>(null)
  const bioAudioMarkerRef = useRef<string | null>(null)
  const bioOverlayVisibleRef = useRef(false)
  const lastBioSessionSampleAtRef = useRef(Number.NEGATIVE_INFINITY)
  const [msgCount, setMsgCount] = useState(0)
  const [lastColor, setLastColor] = useState<string>('—')
  const [activeRendererLabel, setActiveRendererLabel] = useState<string>('—')
  const [revisionCycleActive, setRevisionCycleActive] = useState(false)
  // Log del tipo di immagine (lettera Vice Consigliere §14-§15): fase
  // onirica e profilo qualità/denoising del fotogramma corrente, letti dal
  // DOM con lo stesso polling già usato per `revisionCycleActive`.
  const [framePhase, setFramePhase] = useState<string>('')
  const [frameQualityProfile, setFrameQualityProfile] = useState<string>('')
  const [publicSessionActive, setPublicSessionActive] = useState(false)
  const [publicSessionQrDataUrl, setPublicSessionQrDataUrl] = useState<string | null>(null)
  // PIANO-040: overlay diagnostico del livello bio-percettivo — richiesto dal
  // Capo Supremo per l'ascolto dal vivo (Task 4.4), non un dato per la
  // performance. Disattivato di default (mai attivo in produzione live senza
  // azione esplicita), si accende/spegne con Maiusc+B.
  const [bioOverlayVisible, setBioOverlayVisible] = useState(false)
  const [bioOverlayState, setBioOverlayState] = useState<BrainBioPerceptionState | null>(null)
  const [bioRegimeChangedAtLabel, setBioRegimeChangedAtLabel] = useState<string>('—')
  const [bioRegimeChangeCount, setBioRegimeChangeCount] = useState(0)
  const [bioRegimeJustChanged, setBioRegimeJustChanged] = useState(false)
  const [bioDreamMultiplier, setBioDreamMultiplier] = useState<string>('—')
  // Richiesto dal braccio destro (2026-08-27): non solo il regime attuale,
  // anche cosa lo blocca — quale transizione è in attesa e quanto manca
  // alla conferma.
  const [bioRegimePending, setBioRegimePending] = useState<BrainBioRegimeDiagnostics | null>(null)

  // La scorciatoia diagnostica delimita anche la registrazione dettagliata.
  // Il session logger del Main cattura questi eventi dal renderer nel file
  // `log/session-*.txt`; fuori dal collaudo non aggiungiamo traffico a 1 Hz.
  useEffect(() => {
    const wasVisible = bioOverlayVisibleRef.current
    bioOverlayVisibleRef.current = bioOverlayVisible
    if (bioOverlayVisible && !wasVisible) {
      lastBioSessionSampleAtRef.current = Number.NEGATIVE_INFINITY
      brainLog('perception-session', 'registrazione bio-percettiva avviata', {
        sampleIntervalMs: 1_000,
      })
    } else if (!bioOverlayVisible && wasVisible) {
      brainLog('perception-session', 'registrazione bio-percettiva conclusa')
    }
  }, [bioOverlayVisible])

  useEffect(() => {
    const id = window.setInterval(() => {
      const algo = morphingRef.current?.__algo
      if (algo === 'brain') {
        const brainRendererId = rootRef.current
          ?.querySelector<HTMLElement>('[data-active-renderer]')
          ?.dataset.activeRenderer
        setActiveRendererLabel(
          brainRendererId
            ? BRAIN_RENDERER_LABELS[brainRendererId] ?? brainRendererId
            : 'Brain',
        )
        setRevisionCycleActive(
          rootRef.current
            ?.querySelector<HTMLElement>('[data-revision-cycle-active]')
            ?.dataset.revisionCycleActive === 'true',
        )
        const framePhaseHost = rootRef.current
          ?.querySelector<HTMLElement>('[data-frame-phase]')
        setFramePhase(framePhaseHost?.dataset.framePhase ?? '')
        setFrameQualityProfile(framePhaseHost?.dataset.frameQualityProfile ?? '')
      } else if (algo) {
        setActiveRendererLabel(MORPHING_ALGO_LABELS[algo] ?? algo)
        setRevisionCycleActive(false)
        setFramePhase('')
        setFrameQualityProfile('')
      } else {
        setActiveRendererLabel('—')
        setRevisionCycleActive(false)
        setFramePhase('')
        setFrameQualityProfile('')
      }
      // PIANO-040: moltiplicatore di regime letto dal DOM, stesso pattern di
      // `data-active-renderer` sopra — sola lettura diagnostica, nessun canale
      // di trasporto nuovo. Presente solo quando Dream-Segmentation ha
      // effettivamente disegnato almeno un fotogramma.
      const dreamMultiplier = rootRef.current
        ?.querySelector<HTMLElement>('[data-brain-dream-segmentation]')
        ?.dataset.brainRegimeMultiplier
      setBioDreamMultiplier(dreamMultiplier ?? '—')
    }, 250)
    return () => window.clearInterval(id)
  }, [])

  // PIANO-040: overlay diagnostico, disattivato di default — Maiusc+B lo
  // accende/spegne. Strumento di collaudo (brief §10/§12), mai attivo in
  // produzione live senza che qualcuno lo accenda esplicitamente.
  //
  // BUG segnalato dal Capo Supremo ("non vedo nulla a video") e corretto:
  // un `keydown` sul solo renderer Output non basta — nella configurazione
  // reale a due finestre l'Output è fullscreen sul proiettore e quasi mai
  // ha il fuoco della tastiera, chi opera il set preme il tasto guardando
  // Control. La scorciatoia vera è registrata a livello OS in
  // `src/main/windows.ts` (`globalShortcut`) e arriva qui via IPC — il
  // listener locale resta solo come fallback innocuo per quando l'Output
  // ha davvero il fuoco (es. sviluppo con una sola finestra).
  useEffect(() => {
    const api = window.fxOutput
    if (!api) return
    const off = api.onToggleBioOverlay(() => {
      setBioOverlayVisible((visible) => !visible)
    })
    return off
  }, [])
  useEffect(() => {
    const api = window.fxOutput
    if (!api) return
    return api.onBioAudioMarker((marker) => {
      bioAudioMarkerRef.current = marker
      brainLog(
        'perception-session',
        marker === null ? 'marcatore Audio manuale rimosso' : 'marcatore Audio manuale',
        { marker },
      )
    })
  }, [])
  // VARCO DOMINA (PIANO-067): `D` con il fuoco sull'Output va al main, che
  // riconosce il doppio comando; il main rimanda qui un solo evento.
  useEffect(() => {
    const api = window.fxOutput
    if (!api?.onDominaToggle) return
    return api.onDominaToggle(() => {
      const controller = morphingRef.current
      if (controller?.__algo !== 'brain' || !controller.toggleDomina) {
        brainLog('domina', 'doppio D ignorato: Brain non è il visual attivo')
        return
      }
      controller.toggleDomina()
    })
  }, [])
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isDominaKey(event)) {
        window.fxOutput?.dominaKey?.()
        return
      }
      if (event.shiftKey && event.key.toLowerCase() === 'b') {
        setBioOverlayVisible((visible) => !visible)
        return
      }
      const digitKey = event.code.startsWith('Digit') ? event.code.slice(-1) : event.key
      if (event.shiftKey && digitKey in BIO_AUDIO_MARKERS) {
        const marker = BIO_AUDIO_MARKERS[digitKey as keyof typeof BIO_AUDIO_MARKERS]
        bioAudioMarkerRef.current = marker
        brainLog('perception-session', 'marcatore Audio manuale', { marker })
        return
      }
      if (event.shiftKey && digitKey === '0') {
        bioAudioMarkerRef.current = null
        brainLog('perception-session', 'marcatore Audio manuale rimosso', { marker: null })
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    const api = window.fxOutput
    if (!api) return

    const offStatus = api.onPublicSessionStatus((status: PublicSessionStatus) => {
      setPublicSessionActive(status.active)
      if (!status.active || !status.formUrl) {
        setPublicSessionQrDataUrl(null)
        return
      }
      QRCode.toDataURL(status.formUrl, { width: PUBLIC_SESSION_QR_SIZE_PX, margin: 1 })
        .then(setPublicSessionQrDataUrl)
        .catch(() => setPublicSessionQrDataUrl(null))
    })

    return offStatus
  }, [])

  useEffect(() => {
    const api = window.fxOutput
    if (!api || !rootRef.current) return

    surfaceRef.current = createVisualSurface(rootRef.current)

    let latestInputState: VisualStatePayload | null = null
    let latestRenderedState: VisualStatePayload | null = null
    let alternationWasEnabled = false
    let alternationPhase: 'brain' | 'morphing' = 'brain'
    let morphingInterludeUntil = Number.NEGATIVE_INFINITY
    let alternateMorphingSettings: AppSettings | null = null
    let alternateMorphingDeck: MorphingRotationCandidate[] = []
    let previousAlternateMorphing: MorphingRotationCandidate | null = null
    let parkedBrainController: MorphingController | null = null
    const rhythmClock = new OutputRhythmClock()
    let rhythmState = rhythmClock.projectState(
      performance.timeOrigin + performance.now(),
    )
    const rhythmSource = () => rhythmState
    // Stato bio-percettivo (PIANO-040, brief team/briefs/brief-stato-bio-percettivo-
    // definitivo.md §10/§17.3): calcolato lato Output accanto al clock ritmico, non
    // dentro. Alimentato allo stesso ingest delle bande (sotto), letto da
    // `createBrainController` via `bioPerceptionSource` — stesso pattern di
    // `rhythmSource`, aggiornato a bassa frequenza (il clock stesso decide quando il
    // valore cambia davvero, non ad ogni frame RAF).
    const bioPerceptionClock = new BrainBioPerceptionClock()
    let bioPerceptionState = bioPerceptionClock.getState()
    // Regime Audio sperimentale (PIANO-044): girato sempre in parallelo alla
    // baseline, sullo stesso ingest — così il cambio di `audioMode` non deve
    // aspettare che il clock "recuperi" stato da zero. MVP (Vice Consigliere
    // 2026-09-11): collegato al Visual, selezionabile — `bioPerceptionSource`
    // sceglie quale stato esporre in base ad `audioMode`. La baseline resta
    // sempre disponibile e invariata.
    const bioExperimentalClock = new BrainBioPerceptionExperimentalClock()
    let audioMode: AppSettings['audioMode'] = 'baseline'
    const bioPerceptionSource = () =>
      audioMode === 'experimental' ? bioExperimentalClock.getState() : bioPerceptionState
    // Motivo dell'ultimo regime (chiusura Item 2 §3): aggiornato allo stesso
    // ingest, letto dal controller solo quando logga un cambio di regime.
    let bioRegimeReason = bioPerceptionClock.getRegimeDiagnostics().regimeReason
    const bioRegimeReasonSource = () => bioRegimeReason
    let lastVoicePerceptionSentAt = Number.NEGATIVE_INFINITY
    let lastVoiceRhythmSentAt = Number.NEGATIVE_INFINITY
    let rhythmRafId = 0
    const projectRhythm = (now: number) => {
      rhythmState = rhythmClock.projectState(performance.timeOrigin + now)
      // BRAIN VOICE: il ritmo già proiettato, in sola lettura, a ~50 Hz.
      if (now - lastVoiceRhythmSentAt >= 20) {
        lastVoiceRhythmSentAt = now
        window.fxOutput?.sendVoiceRhythm?.({
          active: rhythmState.active ?? false,
          beatIndex: rhythmState.beatIndex,
          beatPhase: rhythmState.beatPhase,
          beatPulse: rhythmState.beatPulse,
          kickEnvelope: rhythmState.kickEnvelope,
          beatDurationMs: rhythmState.beatDurationMs,
        })
      }
      const transition = morphingTransitionRef.current
      if (transition?.active && latestRenderedState) {
        const completed = updateMorphingTransition(
          transition,
          latestRenderedState,
          now,
        )
        if (completed) {
          morphingTransitionRef.current = null
          morphingRef.current = completed
          completed.__settings = latestRenderedState.settings
          completed.__key = morphingKey(latestRenderedState)
          completed.setOpacity?.(1)
        }
      }
      rhythmRafId = requestAnimationFrame(projectRhythm)
    }
    rhythmRafId = requestAnimationFrame(projectRhythm)

    const onBrainStoryCycleComplete = (completion: BrainStoryCycleCompletion): void => {
      const settings = latestInputState?.settings
      if (!settings?.alternateBrainWithMorphing) return
      const previous = previousAlternateMorphing ??
        morphingRotationCandidateFromSettings(settings)
      if (alternateMorphingDeck.length === 0) {
        alternateMorphingDeck = buildMorphingInterludeDeck(previous)
      }
      const candidate = alternateMorphingDeck.shift()
      if (!candidate) return
      if (candidate.algorithm === 'none') return
      previousAlternateMorphing = candidate
      alternateMorphingSettings = createAlternateMorphingSettings(
        settings,
        candidate.algorithm,
        candidate.presetId ?? 'default',
      )
      alternationPhase = 'morphing'
      morphingInterludeUntil = performance.now() +
        calculateStoryMorphingInterludeMs(completion.brainDurationMs)
    }

    const off = api.onVisualState((inputState: VisualStatePayload) => {
      // Libera subito il canale: il Main può conservare un solo pending recente.
      api.sendVisualStateAck(inputState.sequenceNumber)
      if (inputState.bandEnergies) {
        const receivedAt = performance.timeOrigin + performance.now()
        rhythmClock.ingestSample(
          inputState.bandEnergies,
          inputState.audioTimestampMs,
          inputState.movingAverages,
          inputState.sequenceNumber,
          receivedAt,
        )
        // Non proiettare qui: projectState consuma il latch `beat`. Il solo RAF
        // Output pubblica il fronte, così tutti i renderer osservano lo stesso
        // stato per l'intero frame visuale.
        //
        // Stato bio-percettivo: alimentato allo stesso ingest, non nel RAF di
        // proiezione — è una memoria multi-secondo, non ha bisogno di essere
        // ricalcolata a ogni frame (§10/§17.3 del brief). `rhythmState.bandTransients`
        // è l'ultima proiezione disponibile (leggermente in ritardo rispetto a questo
        // campione): tollerabile; il regime applica comunque 3 s di conferma.
        const bioRhythmInput = {
          kickEnvelope: rhythmState.kickEnvelope,
          beatPulse: rhythmState.beatPulse,
          active: rhythmState.active ?? false,
        }
        bioPerceptionState = bioPerceptionClock.ingestSample(
          inputState.bandEnergies,
          inputState.audioTimestampMs ?? receivedAt,
          rhythmState.bandTransients,
          // Brief Audio 2026-08-31: la leggibilità della griglia ritmica entra
          // in `perceptualPressure`. Nessun segnale nuovo — kick/pulsazione
          // dal clock ritmico già proiettato.
          bioRhythmInput,
        )
        // Regime sperimentale (PIANO-044): stesso ingest della baseline,
        // sempre calcolato — così il cambio di `audioMode` non deve
        // aspettare che il clock "recuperi" stato da zero.
        bioExperimentalClock.ingestSample(
          inputState.bandEnergies,
          inputState.audioTimestampMs ?? receivedAt,
          rhythmState.bandTransients,
          bioRhythmInput,
        )
        const nextAudioMode = inputState.settings?.audioMode === 'experimental'
          ? 'experimental'
          : 'baseline'
        if (nextAudioMode !== audioMode) {
          audioMode = nextAudioMode
          brainLog('perception', `regime Audio selezionato: ${audioMode}`, { audioMode })
        }
        // BRAIN VOICE (PIANO-072): la voce consuma lo stato percettivo già
        // calcolato qui, in sola lettura, a 5 Hz. Nessun segnale nuovo: la
        // «musica assente» è il silenzio reale già autorizzato dalla baseline.
        if (receivedAt - lastVoicePerceptionSentAt >= 200) {
          lastVoicePerceptionSentAt = receivedAt
          const voiceBio = bioPerceptionSource()
          window.fxOutput?.sendBioPerception?.({
            regime: voiceBio.regime,
            perceptualPressure: voiceBio.signals.perceptualPressure,
            persistence: voiceBio.signals.persistence,
            change: voiceBio.signals.change,
            residual: voiceBio.signals.residual,
            pressureTrend: voiceBio.signals.pressureTrend,
            musicPresent: !bioPerceptionClock.getRegimeDiagnostics().silenceAuthorized,
          })
        }
        // PIANO-040: overlay diagnostico — solo lettura, nessun effetto sul
        // comportamento. `previousBioRegimeRef` distingue "primo valore mai
        // visto" (non è un cambio, è l'arrivo del primo dato) da un cambio
        // di regime vero, che è invece l'evento che il Capo Supremo ha
        // chiesto di rendere visibile ("se resta bloccato sullo stesso
        // valore per tutto il set, quello è il dato che serve").
        // BUG EVIDENTE corretto (2026-09-12): overlay, log 1Hz e conteggio
        // cambi leggevano sempre `bioPerceptionState` (baseline), anche con
        // `audioMode='experimental'` selezionato — deliberato quando questo
        // overlay è nato (PIANO-040, prima che experimental esistesse), ma
        // diventato un bug ora che experimental pilota davvero il Visual:
        // chi guardava il pannello per verificare un fix vedeva sempre il
        // regime della baseline (assai più mobile, mai il proprio). Root
        // cause della segnalazione "alternanza senza senso" di questa
        // sessione: il log 1Hz mostrava `decompression` (baseline) in un
        // istante in cui il log dei cambi — che invece usa
        // `bioPerceptionSource`, il segnale reale dei renderer — era ancora
        // fermo su `respiro-alto` da 65s. Ora tutti e tre seguono
        // `bioPerceptionSource()`, la stessa fonte dei renderer.
        const currentBioState = bioPerceptionSource()
        const bioDiagnostics = bioPerceptionClock.getRegimeDiagnostics()
        bioRegimeReason = bioDiagnostics.regimeReason
        setBioOverlayState(currentBioState)
        setBioRegimePending(bioDiagnostics)
        const bioSampleAt = inputState.audioTimestampMs ?? receivedAt
        if (
          bioOverlayVisibleRef.current &&
          bioSampleAt - lastBioSessionSampleAtRef.current >= 1_000
        ) {
          lastBioSessionSampleAtRef.current = bioSampleAt
          const activeRenderer = rootRef.current
            ?.querySelector<HTMLElement>('[data-active-renderer]')
            ?.dataset.activeRenderer ?? null
          brainLog('perception-session', 'campione bio-percettivo 1 Hz', {
            audioTimestampMs: bioSampleAt,
            sequenceNumber: inputState.sequenceNumber,
            bands: inputState.bandEnergies,
            transients: rhythmState.bandTransients,
            rhythm: {
              active: rhythmState.active ?? false,
              kickEnvelope: rhythmState.kickEnvelope,
              beatPulse: rhythmState.beatPulse,
              beatPhase: rhythmState.beatPhase,
            },
            signals: currentBioState.signals,
            diagnostics: bioDiagnostics,
            experimentalDiagnostics: bioExperimentalClock.getExperimentalDiagnostics(),
            regime: currentBioState.regime,
            audioMode,
            audioMarker: bioAudioMarkerRef.current,
            activeRenderer,
          })
        }
        if (
          previousBioRegimeRef.current !== null &&
          previousBioRegimeRef.current !== currentBioState.regime
        ) {
          setBioRegimeChangedAtLabel(new Date().toLocaleTimeString())
          setBioRegimeChangeCount((count) => count + 1)
          setBioRegimeJustChanged(true)
          if (bioRegimeFlashTimeoutRef.current !== null) {
            window.clearTimeout(bioRegimeFlashTimeoutRef.current)
          }
          bioRegimeFlashTimeoutRef.current = window.setTimeout(() => {
            setBioRegimeJustChanged(false)
            bioRegimeFlashTimeoutRef.current = null
          }, 2_500)
        }
        previousBioRegimeRef.current = currentBioState.regime
      }
      latestInputState = inputState
      const alternationEnabled = inputState.settings?.alternateBrainWithMorphing === true
      if (alternationEnabled && !alternationWasEnabled) {
        alternationPhase = 'brain'
        alternateMorphingSettings = null
        alternateMorphingDeck = []
        previousAlternateMorphing = morphingRotationCandidateFromSettings(
          inputState.settings!,
        )
        morphingInterludeUntil = Number.NEGATIVE_INFINITY
      } else if (!alternationEnabled && alternationWasEnabled) {
        alternationPhase = 'brain'
        alternateMorphingSettings = null
        alternateMorphingDeck = []
        previousAlternateMorphing = null
      }
      alternationWasEnabled = alternationEnabled
      if (
        alternationEnabled &&
        alternationPhase === 'morphing' &&
        performance.now() >= morphingInterludeUntil
      ) {
        alternationPhase = 'brain'
        alternateMorphingSettings = null
      }
      const state = alternationEnabled
        ? alternationPhase === 'morphing' && alternateMorphingSettings
          ? withVisualSettings(inputState, alternateMorphingSettings)
          : brainStoryState(inputState)
        : inputState
      // Base flat color
      surfaceRef.current?.setColor(state.backgroundColor)
      
      const targetKey = morphingKey(state)
      const currentKey = morphingRef.current?.__key ?? 'none'
      const currentFamily = morphingFamilyFromKey(currentKey)
      const targetFamily = morphingFamilyFromKey(targetKey)
      const targetTransitionKind = transitionKind(currentKey, targetKey)
      if (!shouldApplyVisualChangeOnRhythm(currentKey, targetKey, rhythmState)) {
        if (morphingRef.current?.__settings) {
          morphingRef.current.updateState({
            ...state,
            useMorphing: true,
            settings: morphingRef.current.__settings,
          })
        }
        setMsgCount((n) => n + 1)
        setLastColor(state.backgroundColor)
        return
      }
      latestRenderedState = state
      const dynamicCrossfade =
        alternationEnabled ||
        parkedBrainController !== null ||
        state.settings?.dynamicPresetEnabled === true ||
        morphingTransitionRef.current?.active === true ||
        targetTransitionKind === 'enter2001' ||
        targetTransitionKind === 'exit2001'

      if (
        visualModeActive(state) &&
        state.settings &&
        currentFamily === '2001' &&
        targetFamily === '2001' &&
        morphingRef.current &&
        currentKey !== targetKey
      ) {
        morphingTransitionRef.current?.from?.destroy()
        morphingTransitionRef.current?.to?.destroy()
        morphingTransitionRef.current = null
        morphingRef.current.setOpacity?.(1)
        morphingRef.current.setTransitionState?.({ kind: 'internal2001', progress: 0 })
        morphingRef.current.updateState(state)
        morphingRef.current.__settings = state.settings
        morphingRef.current.__key = targetKey
        window.setTimeout(() => {
          morphingRef.current?.setTransitionState?.(null)
        }, INTERNAL_2001_PRESET_TRANSITION_MS)
        setMsgCount((n) => n + 1)
        setLastColor(state.backgroundColor)
        return
      }

      if (!dynamicCrossfade) {
        if (visualModeActive(state) && state.settings) {
          const algo: VisualFamily = state.settings.useBrain
            ? 'brain'
            : activeMorphingAlgorithm(state.settings.morphingAlgorithm)

          if (algo !== 'psy-hyp' && morphingTransitionRef.current) {
            morphingTransitionRef.current.from?.destroy()
            morphingTransitionRef.current.to?.destroy()
            morphingTransitionRef.current = null
          }

          if (morphingRef.current && morphingRef.current.__algo !== algo) {
            morphingTransitionRef.current?.from?.destroy()
            morphingTransitionRef.current?.to?.destroy()
            morphingTransitionRef.current = null
            morphingRef.current.destroy()
            morphingRef.current = null
          }

          const shouldSoftSwitchPsyHyp =
            algo === 'psy-hyp' &&
            morphingRef.current &&
            (morphingRef.current.__key ?? 'none') !== targetKey

          if (shouldSoftSwitchPsyHyp) {
            morphingTransitionRef.current?.from?.destroy()
            morphingTransitionRef.current = beginMorphingTransition(
              rootRef.current!,
              state,
              morphingRef.current,
              onBrainStoryCycleComplete,
              false,
              rhythmSource,
              bioPerceptionSource,
              bioRegimeReasonSource,
            )
            morphingRef.current = morphingTransitionRef.current.to
            morphingRef.current?.setOpacity?.(0)
          }

          const transition = morphingTransitionRef.current
          if (transition?.active) {
            const completed = updateMorphingTransition(transition, state)
            if (completed) {
              morphingTransitionRef.current = null
              morphingRef.current = completed
              morphingRef.current.__settings = state.settings
              morphingRef.current.__key = targetKey
            }
          }

          if (!morphingRef.current) {
            morphingRef.current = createMorphingController(
              rootRef.current!,
              state,
              onBrainStoryCycleComplete,
              rhythmSource,
              bioPerceptionSource,
              bioRegimeReasonSource,
            )
            morphingRef.current?.setOpacity?.(1)
          }
          morphingRef.current?.updateState(state)
          if (morphingRef.current) {
            morphingRef.current.__settings = state.settings
            morphingRef.current.__key = targetKey
          }
        } else if (morphingRef.current) {
          morphingRef.current.destroy()
          morphingRef.current = null
        }
      } else {
        if ((morphingRef.current?.__key ?? 'none') !== targetKey) {
          const returningToParkedBrain =
            targetFamily === 'brain' && parkedBrainController !== null
          const currentController = morphingRef.current
          const previousTransition = morphingTransitionRef.current
          const retainedControllers = new Set<MorphingController | null>([
            currentController,
            parkedBrainController,
          ])
          for (const controller of [previousTransition?.from, previousTransition?.to]) {
            if (controller && !retainedControllers.has(controller)) controller.destroy()
          }
          morphingTransitionRef.current = null

          if (returningToParkedBrain && parkedBrainController) {
            const brainController = parkedBrainController
            brainController.resumeStoryCycleAfterInterlude?.()
            if (currentController && currentController !== brainController) {
              morphingTransitionRef.current = beginMorphingTransitionTo(
                state,
                currentController,
                brainController,
              )
              morphingRef.current = brainController
              brainController.setOpacity?.(0)
            } else {
              morphingRef.current = brainController
              brainController.setOpacity?.(1)
            }
            parkedBrainController = null
          } else {
            const preserveBrain =
              alternationEnabled &&
              alternationPhase === 'morphing' &&
              currentFamily === 'brain' &&
              currentController !== null
            if (preserveBrain) parkedBrainController = currentController
            morphingTransitionRef.current = beginMorphingTransition(
              rootRef.current!,
              state,
              currentController,
              onBrainStoryCycleComplete,
              preserveBrain,
              rhythmSource,
              bioPerceptionSource,
              bioRegimeReasonSource,
            )
            morphingRef.current = morphingTransitionRef.current.to
            morphingRef.current?.setOpacity?.(0)
          }
        }

        const transition = morphingTransitionRef.current
        if (transition?.active) {
          const completed = updateMorphingTransition(transition, state)
          if (completed) {
            morphingTransitionRef.current = null
            morphingRef.current = completed
            morphingRef.current?.setOpacity?.(1)
          }
        } else if (morphingRef.current) {
          morphingRef.current.setOpacity?.(1)
          morphingRef.current.updateState(state)
          morphingRef.current.__settings = state.settings
          morphingRef.current.__key = targetKey
        }
      }

      setMsgCount((n) => n + 1)
      setLastColor(state.backgroundColor)
    })
    // Handshake: il Main invia il primo stato solo dopo la registrazione del listener.
    api.notifyVisualStateReady()

    return () => {
      off()
      cancelAnimationFrame(rhythmRafId)
      surfaceRef.current?.destroy()
      surfaceRef.current = null
      const controllers = new Set([
        morphingRef.current,
        morphingTransitionRef.current?.from,
        morphingTransitionRef.current?.to,
        parkedBrainController,
      ])
      for (const controller of controllers) controller?.destroy()
      morphingRef.current = null
      morphingTransitionRef.current = null
      parkedBrainController = null
    }
  }, [])

  if (!window.fxOutput) {
    return (
      <div style={{ color: 'red', padding: 20, fontFamily: 'monospace' }}>
        <h1>Errore IPC</h1>
        <p>window.fxOutput non è definito nel preload script.</p>
        <p>URL: {window.location.href}</p>
      </div>
    )
  }

  return (
    <div className="output-root" style={{ position: 'fixed', inset: 0, overflow: 'hidden', backgroundColor: 'black' }}>
      <div ref={rootRef} style={{ position: 'absolute', inset: 0 }} />
      {msgCount === 0 ? (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 9998,
            display: 'grid',
            placeItems: 'center',
            background: '#170204',
            color: '#ffb3a6',
            fontFamily: 'monospace',
            fontSize: 18,
            letterSpacing: 0,
            pointerEvents: 'none',
          }}
        >
          USCITA PRONTA — in attesa dello stato visuale
        </div>
      ) : null}
      {/* Debug overlay — rimuovere dopo verifica */}
      <div
        style={{
          position: 'fixed',
          top: 8,
          left: 8,
          zIndex: 9999,
          background: 'rgba(0,0,0,0.65)',
          color: '#0f0',
          fontFamily: 'monospace',
          fontSize: 11,
          padding: '4px 8px',
          borderRadius: 4,
          pointerEvents: 'none',
          lineHeight: 1.6,
        }}
      >
        uscita: ✓<br />
        messaggi: {msgCount}<br />
        colore: {lastColor}
      </div>
      <div
        style={{
          position: 'fixed',
          bottom: 8,
          right: 8,
          zIndex: 9999,
          background: 'rgba(0,0,0,0.65)',
          color: '#0f0',
          fontFamily: 'monospace',
          fontSize: 12,
          padding: '4px 8px',
          borderRadius: 4,
          pointerEvents: 'none',
          lineHeight: 1.5,
        }}
      >
        {activeRendererLabel}
        {bioOverlayState && (
          // Brief del braccio destro (punto 2) + brief Visual "due assi" §23 +
          // Item 3: etichetta di stato accanto al tipo di morphing, sempre
          // visibile senza aprire l'overlay di collaudo Maiusc+B. Mostra i
          // cinque nomi in chiaro — inclusi BOOTSTRAP e STASI · LIVELLO
          // INDETERMINATO, i due volti di `unresolved` (prima era nascosta).
          <>
            <br />
            <span style={{ color: '#7fd1ff' }}>
              {bioRegimeDisplayLabel(bioOverlayState.regime, bioRegimePending)}
            </span>
          </>
        )}
        {revisionCycleActive && (
          <>
            <br />
            <span style={{ color: '#ffa53d' }}>Riattivazione attiva</span>
          </>
        )}
        {framePhase && (
          // Lettera Vice Consigliere §14-§15: tipo di immagine (Soglia →
          // Metamorfosi → Condensazione → Eco) e profilo qualità/denoising
          // realmente in uso, derivati dallo stato reale della storia
          // (`deriveOneiricPhase`/`scene.renderMode`), non testo decorativo.
          <>
            <br />
            <span style={{ color: '#c792ea' }}>
              {framePhase.toLocaleUpperCase()}
              {frameQualityProfile ? ` · ${frameQualityProfile.toLocaleUpperCase()}` : ''}
            </span>
          </>
        )}
      </div>
      {bioOverlayVisible ? (
        <div
          style={{
            position: 'fixed',
            top: 8,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 9999,
            background: bioRegimeJustChanged ? 'rgba(255,255,255,0.92)' : 'rgba(0,0,0,0.78)',
            color: bioRegimeJustChanged ? '#000' : '#fff',
            fontFamily: 'monospace',
            fontSize: 20,
            lineHeight: 1.5,
            padding: '10px 16px',
            borderRadius: 6,
            border: bioRegimeJustChanged ? '3px solid #fff' : '1px solid rgba(255,255,255,0.35)',
            pointerEvents: 'none',
            minWidth: 720,
          }}
        >
          <div style={{ fontSize: 14, opacity: 0.75, letterSpacing: 1 }}>
            BIO-PERCETTIVO — strumento di collaudo (Maiusc+B per nascondere)
          </div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>
            marker Audio: ⇧1 PRESSURIZED · ⇧2 DECOMPRESSION · ⇧3 ALTO · ⇧4 PROFONDO · ⇧0 cancella
          </div>
          <div style={{ fontSize: 26, fontWeight: 'bold', margin: '4px 0' }}>
            {bioOverlayState ? bioRegimeDisplayLabel(bioOverlayState.regime, bioRegimePending) : '—'}
          </div>
          <div>persistence&nbsp;&nbsp;{formatBioSignal(bioOverlayState?.signals.persistence)}</div>
          <div>change&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;{formatBioSignal(bioOverlayState?.signals.change)}</div>
          <div>residual&nbsp;&nbsp;&nbsp;&nbsp;{formatBioSignal(bioOverlayState?.signals.residual)}</div>
          <div>pressure&nbsp;&nbsp;&nbsp;&nbsp;{formatBioSignal(bioOverlayState?.signals.perceptualPressure)}</div>
          <div>
            trend&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
            {bioOverlayState
              ? `${BIO_TREND_ARROWS[bioOverlayState.signals.pressureTrend]} ${bioOverlayState.signals.pressureTrend}`
              : '—'}
          </div>
          <div style={{ marginTop: 8, opacity: 0.85 }}>
            renderer: {activeRendererLabel}
            {bioDreamMultiplier !== '—' ? ` (×${bioDreamMultiplier})` : ''}
          </div>
          <div style={{ marginTop: 4, fontSize: 14, opacity: 0.75 }}>
            ultimo cambio regime: {bioRegimeChangedAtLabel} — cambi finora: {bioRegimeChangeCount}
          </div>
          <div style={{ marginTop: 4, fontSize: 16, opacity: 0.9, whiteSpace: 'pre-line' }}>
            {formatBioRegimeDiagnostics(bioRegimePending)}
          </div>
        </div>
      ) : null}
      {publicSessionActive && publicSessionQrDataUrl ? (
        <img
          src={publicSessionQrDataUrl}
          alt="QR sessione pubblica"
          style={{
            position: 'fixed',
            bottom: 8,
            left: 8,
            zIndex: 9999,
            width: PUBLIC_SESSION_QR_SIZE_PX,
            height: PUBLIC_SESSION_QR_SIZE_PX,
            borderRadius: 4,
            pointerEvents: 'none',
          }}
        />
      ) : null}
    </div>
  )
}
