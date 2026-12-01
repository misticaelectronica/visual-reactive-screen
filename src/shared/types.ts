import type { DreamImageArchiveEntry } from './brain/dreamRevisionCycle'

export type BandKey = 'low' | 'lowMid' | 'mid' | 'high'

export type MorphingAlgorithm = 'liquid' | 'oniric' | 'psy-hyp' | '2001' | 'black-panel-reveal' | 'fluid-lattice' | 'dust-veil' | 'entita' | 'onde-gravitazionali'
export type FlashMode = 'high' | 'mid' | 'low' | 'off'
export type MotionProfile = 'dub' | 'techno' | 'ambient'

// Regime Audio bio-percettivo (PIANO-044): `baseline` è il regime corrente
// (pressione aggregata, brainBioPerception.ts, congelato); `experimental` è
// il regime sotto collaudo (ballabilità/entrainment/costrizione motoria,
// brainBioPerceptionExperimental.ts). Selezione esplicita, nessuna migrazione
// automatica: nella prima consegna experimental è solo diagnostico e il
// Visual resta collegato alla baseline.
export type AudioMode = 'baseline' | 'experimental'
const AUDIO_MODES: AudioMode[] = ['baseline', 'experimental']

export function isAudioMode(value: unknown): value is AudioMode {
  return typeof value === 'string' && AUDIO_MODES.includes(value as AudioMode)
}

// Livelli di qualità della generazione Brain (PIANO-050).
export type BrainImageQuality = 'low' | 'mid' | 'high'
const BRAIN_IMAGE_QUALITIES: BrainImageQuality[] = ['low', 'mid', 'high']

export function isBrainImageQuality(value: unknown): value is BrainImageQuality {
  return typeof value === 'string' &&
    BRAIN_IMAGE_QUALITIES.includes(value as BrainImageQuality)
}

/** Oltre questa lunghezza il negative prompt non entra in un blocco CLIP. */
export const BRAIN_NEGATIVE_PROMPT_MAX_CHARS = 300
export type BrainRendererId =
  | 'print2d'
  | 'psycho2d'
  | 'vector-morph'
  | 'material-morph'
  | 'filter-psiche'
  | 'bauhaus-morph'
  | 'dream-segmentation'
  | 'glitch-morph'
  | 'fractal-spiral-degeneration'
  | 'deliquescence'
  | 'psicofantasma'
  | 'cut-out'
  | 'fluid-bind'
export type BrainRendererMode = 'manual' | 'rotation' | 'story-cycle'

export const MORPHING_ALGORITHMS: MorphingAlgorithm[] = [
  'liquid',
  'oniric',
  'psy-hyp',
  '2001',
  // Nuove grammatiche di morphing, V1 (PIANO-068).
  'black-panel-reveal',
  'fluid-lattice',
  // DUST VEIL (PIANO-069).
  'dust-veil',
  // ENTITÀ (PIANO-070).
  'entita',
  // VIAGGIO NELLE ONDE GRAVITAZIONALI (PIANO-071).
  'onde-gravitazionali',
]

/** Preset unico delle grammatiche V1: la materia viene dai colori correnti. */
export const GRAMMAR_MORPHING_PRESETS: readonly { id: string; name: string }[] = [
  { id: 'default', name: 'Default' },
]
export const FLASH_MODES: FlashMode[] = ['high', 'mid', 'low', 'off']
export const MOTION_PROFILES: MotionProfile[] = ['dub', 'techno', 'ambient']
export const BRAIN_RENDERER_IDS: BrainRendererId[] = [
  'print2d',
  'psycho2d',
  'vector-morph',
  'material-morph',
  'filter-psiche',
  'bauhaus-morph',
  'dream-segmentation',
  'glitch-morph',
  'fractal-spiral-degeneration',
  'deliquescence',
  'psicofantasma',
  'cut-out',
  'fluid-bind',
]
export const BRAIN_RENDERER_MODES: BrainRendererMode[] = [
  'manual',
  'rotation',
  'story-cycle',
]

export function isMorphingAlgorithm(value: unknown): value is MorphingAlgorithm {
  return typeof value === 'string' && MORPHING_ALGORITHMS.includes(value as MorphingAlgorithm)
}

/**
 * Algoritmi morphing disattivati per disposizione del Capo Supremo.
 * Codice, preset e transizioni restano; per riattivare basta togliere l'id
 * da questo elenco.
 * - `2001` (2026-11-28: «Morphing Algoritmo 2001 da disattivare non togliere»).
 * - `liquid` (2026-11-28): Liquid Morphing, il primo morphing di Mistica
 *   Electronica, disattivato con onore e con gratitudine per il grande
 *   servizio reso: «disattiviamolo via opzione, senza cancellarlo».
 */
export const DISABLED_MORPHING_ALGORITHMS: readonly MorphingAlgorithm[] = ['2001', 'liquid']

export function isMorphingAlgorithmEnabled(algorithm: MorphingAlgorithm): boolean {
  return !DISABLED_MORPHING_ALGORITHMS.includes(algorithm)
}

/**
 * Ripiego per un algoritmo disattivato o non valido: il primo attivo
 * dell'elenco (oggi Oniric, che condivide le famiglie di preset di Liquid).
 */
export function fallbackMorphingAlgorithm(): MorphingAlgorithm {
  return MORPHING_ALGORITHMS.find(isMorphingAlgorithmEnabled) ?? 'oniric'
}

export function isFlashMode(value: unknown): value is FlashMode {
  return typeof value === 'string' && FLASH_MODES.includes(value as FlashMode)
}

export function isBrainRendererId(value: unknown): value is BrainRendererId {
  return typeof value === 'string' && BRAIN_RENDERER_IDS.includes(value as BrainRendererId)
}

export function isBrainRendererMode(value: unknown): value is BrainRendererMode {
  return typeof value === 'string' && BRAIN_RENDERER_MODES.includes(value as BrainRendererMode)
}

export interface BandEnergies {
  low: number
  lowMid: number
  mid: number
  high: number
}

// `usb-pro`: Enttec DMX USB Pro e compatibili. `open-dmx`: FTDI senza firmware (Open DMX).
export type DmxInterface = 'usb-pro' | 'open-dmx'
// `7ch`: PAR xkl-A4 (master, R, G, B, vuoto, funzione, velocità). `3ch`: RGB.
export type DmxProfile = '7ch' | '3ch'

/** Comando cromatico di alto livello: nessun dettaglio DMX. */
export interface DmxProducerCommand {
  producer: string
  colors: string[]
  transitionMs: number
}

export interface AppSettings {
  fftSize: 256 | 512 | 1024 | 2048 | 4096 | 8192
  smoothingTimeConstant: number
  lowThresholdMultiplier: number
  lowMidThresholdMultiplier: number
  midThresholdMultiplier: number
  highThresholdMultiplier: number
  flashDurationMs: number
  decayMs: number
  cooldownMs: number
  sensitivity: number
  maxFlashesPerSecond: number
  flashMode: FlashMode
  idleColor: string
  basePinkColor: string
  hotPinkColor: string
  whiteFlashColor: string
  softMode: boolean
  selectedDisplayId: number | null
  selectedAudioInputId: string | null
  useMorphing: boolean
  useBrain: boolean
  /** @deprecated Compatibilità con sessioni salvate; non estendere. Vedi working/DEPRECATED.md. */
  alternateBrainWithMorphing: boolean
  /** ANIMATRONIX: fase post-storia che anima i 4 raster della storia conclusa. Default spento. */
  animatronixEnabled: boolean
  /** STORY CONSTELLATION: rete 3D di nodi-storia fra una storia e l'altra e all'avvio (PIANO-061). Default spento. */
  storyConstellationEnabled: boolean
  /** Pannello «PSICHEDEL // BUFFER GREZZO» a destra dell'Output. Default spento. */
  showRawBufferMonitor: boolean
  /** Barra della storia a sinistra dell'Output. Default spento: resta solo il box dei log in basso. */
  showStoryPanel: boolean
  brainRendererId: BrainRendererId
  brainRendererMode: BrainRendererMode
  brainRendererRotationMs: number
  morphingAlgorithm: MorphingAlgorithm
  morphingPresetId: string
  motionProfile: MotionProfile
  /** Regime Audio bio-percettivo: 'baseline' (default) o 'experimental' (PIANO-044). */
  audioMode: AudioMode
  debugMorphingVisibility: boolean
  morphingOpacity: number
  morphingMinOpacity: number
  morphingLuminanceBoost: number
  morphingGlowIntensity: number
  morphingContrast: number
  morphingScale: number
  morphingEdgeSoftness: number
  backgroundDarkness: number
  flashTriggerBandMin: number
  flashTriggerBandMax: number
  secondaryFlashBandMin: number
  secondaryFlashBandMax: number
  flashThreshold: number
  transientDelta: number
  lowDominanceBlockRatio: number
  subMovement: number
  kickMovement: number
  flashOnKick: boolean
  lowPowerMode: boolean
  /**
   * Emergenza (PIANO-053, default spento): impedisce l'inferenza dei prompt
   * immagine riconosciuti espliciti. Non modifica testi o prompt.
   */
  blockExplicitImages: boolean
  /**
   * Episodi del pubblico: aggiunge termini relativi ai bambini al negative
   * prompt della scena esplicita e delle immagini immediatamente vicine.
   */
  childSafetyNegativePromptEnabled: boolean
  /**
   * Qualità della generazione Brain (disp. Capo Supremo 2026-10-11, PIANO-050):
   * `low` = meno step, `high` = step di `config/brainRendering.json`. Con la
   * classifier-free guidance ogni step costa circa il doppio.
   */
  brainImageQuality: BrainImageQuality
  /**
   * Negative prompt della generazione Brain: soltanto difetti anatomici, mai
   * termini su nudità o contenuto (linea Explicit V1).
   */
  brainNegativePrompt: string
  /**
   * Seconda passata sui volti (PIANO-063): img2img locale sui volti rilevati.
   * Mai sull'interludio, spenta in `lowPowerMode`.
   */
  brainFaceDetailEnabled: boolean
  /**
   * Colori che Brain manda alle luci: `frame` = colori dominanti
   * dell'immagine generata, a ogni fotogramma; `render` = colori del render a
   * schermo, aggiornati di continuo e veloci come il render; `sequence` =
   * tutte le luci insieme, un colore alla volta della sequenza
   * dell'indicatore, avanzando a ogni beat.
   */
  dmxBrainColorSource: 'frame' | 'render' | 'sequence'
  /** Saturazione delle luci per i producer: 0 colori veri, 1 tinta pura. */
  dmxSaturation: number
  /** Modulo luci DMX: caricato solo se attivo. */
  dmxEnabled: boolean
  dmxInterface: DmxInterface
  /** Fixture in cascata, indirizzi consecutivi da 1. */
  dmxFixtureProfiles: DmxProfile[]
  selectedColorPresetId: string | null
  dynamicPresetEnabled: boolean
  dynamicColorRotationEnabled: boolean
  dynamicMorphingRotationEnabled: boolean
  /** URL del Google Form pubblico (codificato nel QR di sessione). */
  publicSessionFormUrl: string
  /** URL del CSV pubblicato del Google Sheet collegato al Form. */
  publicSessionCsvUrl: string
  /**
   * BRAIN VOICE (PIANO-072): microfono della voce, indipendente
   * dall'ingresso musicale. Memorizzato, ma la voce parte sempre spenta.
   */
  voiceInputDeviceId: string | null
  /** Uscita della voce elaborata; `null` = uscita di sistema. */
  voiceOutputDeviceId: string | null
  /** Gain del microfono in dB, −24…+24. */
  voiceInputGainDb: number
  /** Volume della voce elaborata, 0…1. */
  voiceOutputVolume: number
  /** VOICE INTENSITY: 0 natura originale, 1 grammatica piena. */
  voiceIntensity: number
  /**
   * Carattere della voce: `metamorphosis` (grammatica approvata) o
   * `profonda` (disposizione del Capo Supremo 2026-11-30: voce bassa e
   * distorsioni forti).
   */
  voiceCharacter: 'metamorphosis' | 'profonda' | 'aliena'
}

/**
 * BRAIN VOICE (PIANO-072): stato percettivo già calcolato dall'Output,
 * inoltrato in sola lettura alla Control Window. Nessun segnale nuovo:
 * `musicPresent` è la negazione di `silenceAuthorized` della baseline.
 */
export type BrainVoicePerceptionPayload = {
  regime: 'unresolved' | 'pressurized' | 'decompression' | 'respiro-alto' | 'respiro-profondo'
  perceptualPressure: number
  persistence: number
  change: number
  residual: number
  pressureTrend: 'rising' | 'stable' | 'falling'
  musicPresent: boolean
}

/**
 * BRAIN VOICE: ritmo già proiettato dal clock dell'Output, inoltrato in sola
 * lettura a ~50 Hz (disposizione del Capo Supremo 2026-11-30: il ritmo
 * comanda nota, timbro e velocità della voce aliena).
 */
export type BrainVoiceRhythmPayload = {
  active: boolean
  beatIndex: number
  beatPhase: number
  beatPulse: number
  kickEnvelope: number
  beatDurationMs: number
}

export interface DisplayInfo {
  id: number
  label: string
  bounds: { x: number; y: number; width: number; height: number }
  size: { width: number; height: number }
  scaleFactor: number
  internal: boolean
}

export interface VisualEngineDebug {
  lowTrigger: boolean
  thresholds: BandEnergies
  whiteMix: number
  pinkHotBlend: number
  overallDrive: number
  flashBlockedReason: 'none' | 'cooldown' | 'rate-limit' | 'panic'
}

export interface VisualEngineOutput {
  backgroundColor: string
  brightness: number
  flashActive: boolean
  flashIntensity: number
  flashMode: FlashMode
  debug: VisualEngineDebug
}

export interface VisualEngineState {
  lastTriggerMs: number
  flashHoldUntilMs: number
  whiteMix: number
  flashHistoryMs: number[]
  pinkHotBlend: number
  overallDrive: number
  customFlashBandAverage?: number
  prevCustomFlashBandEnergy?: number
  secondaryFlashBandAverage?: number
  flashStartedAtMs?: number
  manualFlashStartedAtMs?: number
  flashPeakIntensity?: number
  lastFlashCandidateMs?: number
  lastFlashCandidateIntervalMs?: number
  regularFlashCandidateCount?: number
}

export interface VisualEngineInput {
  nowMs: number
  /** Delta temporale dal frame precedente (per decay/attack coerenti) */
  deltaMs: number
  bandEnergies: BandEnergies
  movingAverages: BandEnergies
  prev: VisualEngineState
  settings: AppSettings
  panic: boolean
  /** Millisecond timestamp until which a manual test flash stays fully white */
  testFlashUntilMs: number
  /** Evita falsi trigger all'avvio mentre le medie non sono stabilizzate */
  audioPrimed: boolean
  rawFrequencyData?: Uint8Array
  sampleRate?: number
}

export const IPC_CHANNELS = {
  getDisplays: 'fx:get-displays',
  openOutput: 'fx:open-output',
  closeOutput: 'fx:close-output',
  saveSettings: 'fx:save-settings',
  loadSettings: 'fx:load-settings',
  sendVisualState: 'fx:send-visual-state',
  /** Main → output renderer */
  visualStatePush: 'fx:visual-state-push',
  /** Output renderer → Main ACK */
  visualStateAck: 'fx:visual-state-ack',
  outputClosed: 'fx:output-closed',
  vectorizeBrainImage: 'fx:vectorize-brain-image',
  readBrainConfigFile: 'fx:read-brain-config-file',
  listAnimatedSvgs: 'fx:list-animated-svgs',
  readAnimatedSvg: 'fx:read-animated-svg',
  /** Fotografie di VARCO DOMINA in `config/domina-images/` (PIANO-067). */
  listDominaImages: 'fx:list-domina-images',
  readDominaImage: 'fx:read-domina-image',
  /** Control/output → main: una pressione di `D` (senza autorepeat). */
  dominaKey: 'fx:domina-key',
  /** Control → main: pulsante VARCO DOMINA in console, un comando già intero. */
  dominaButton: 'fx:domina-button',
  /** Main → output: doppio `D` riconosciuto, un solo evento. */
  dominaToggle: 'fx:domina-toggle',
  writeBrainPhrasesFile: 'fx:write-brain-phrases-file',
  saveConsciousnessMemory: 'fx:save-consciousness-memory',
  updateConsciousnessState: 'fx:update-consciousness-state',
  suggestConsciousnessMotion: 'fx:suggest-consciousness-motion',
  saveDreamImage: 'fx:save-dream-image',
  queryDreamImageEntries: 'fx:query-dream-image-entries',
  loadDreamImages: 'fx:load-dream-images',
  publicSessionStart: 'fx:public-session-start',
  publicSessionStop: 'fx:public-session-stop',
  /** Main → control/output: stato della sessione pubblica dopo ogni polling. */
  publicSessionStatus: 'fx:public-session-status',
  /** Main → output: un nuovo input online, da trasformare in una storia dedicata. */
  publicOnlinePhrase: 'fx:public-online-phrase',
  // PIANO-040: scorciatoia Maiusc+B registrata a livello OS (globalShortcut,
  // non un keydown del renderer) — nella configurazione a due finestre
  // (Control con il fuoco, Output sul proiettore quasi mai focalizzato) un
  // keydown sul solo renderer Output non arriva mai. Main → output.
  toggleBioOverlay: 'fx:toggle-bio-overlay',
  /** Main → output: annotazione manuale del collaudatore Audio (Maiusc+0..4). */
  bioAudioMarker: 'fx:bio-audio-marker',
  dmxOpen: 'fx:dmx-open',
  dmxSend: 'fx:dmx-send',
  dmxClose: 'fx:dmx-close',
  /** Control → main: cattura ridotta dello schermo di output per le luci. */
  dmxCaptureScreen: 'fx:dmx-capture-screen',
  /** Output → main: comando cromatico di un producer (Brain). */
  dmxProducer: 'fx:dmx-producer',
  /** Main → control: inoltro al controller DMX. */
  dmxProducerPush: 'fx:dmx-producer-push',
  /** Output → main: stato percettivo per BRAIN VOICE (PIANO-072). */
  bioPerception: 'fx:bio-perception',
  /** Main → control: inoltro dello stato percettivo a BRAIN VOICE. */
  bioPerceptionPush: 'fx:bio-perception-push',
  /** Output → main: ritmo proiettato per BRAIN VOICE. */
  voiceRhythm: 'fx:voice-rhythm',
  /** Main → control: inoltro del ritmo a BRAIN VOICE. */
  voiceRhythmPush: 'fx:voice-rhythm-push',
} as const

export type BrainConfigFileName = 'brainPhrases.txt' | 'brainRendering.json'

// Ciclo di Revisione (PIANO-034): archivio su disco delle immagini già
// generate ad alta qualità, indicizzate per tag (fase onirica + stato
// bioenergetico, vedi `@shared/brain/dreamRevisionCycle.ts`). Separato
// dalla memoria autobiografica di Coscienza Onirica — è un asset
// tecnico, non un ricordo.
export type SaveDreamImageRequest = {
  tag: string
  storyId: string
  frameId: string
  frameIndex: number
  energy: number
  title: string
  bytes: Uint8Array
}

export type LoadedDreamImage = {
  fileName: string
  bytes: Uint8Array
}

export type ConsciousnessMemoryKind =
  | 'origin'
  | 'perception'
  | 'interpretation'
  | 'imagination'
  | 'revision'
  | 'return-to-origin'

export type ConsciousnessMemoryDraft = {
  kind: ConsciousnessMemoryKind
  title: string
  source: string
  episodeId: string
  perceived: string
  interpretation: string
  imagination?: string | null
  reason: string
  relatedMemoryIds?: string[]
  supersedesMemoryId?: string | null
  salience?: number
  deduplicationKey?: string | null
}

export type ConsciousnessMemorySaveResult = {
  created: boolean
  kind: ConsciousnessMemoryKind
  memoryId: string
  relativePath: string
  consultedFiles: string[]
}

export type ConsciousnessAttentionTarget =
  | 'silence'
  | 'low'
  | 'lowMid'
  | 'mid'
  | 'high'
  | 'flash'

export type ConsciousnessStateSnapshot = {
  episodeId: string
  cycleNumber: number
  observedAt: string
  phase: 'observing'
  attentionTarget: ConsciousnessAttentionTarget
  attentionReason: string
  bandEnergies: BandEnergies
  movingAverages: BandEnergies | null
  backgroundColor: string
  brightness: number
  flashActive: boolean
  interpretation: string
  provisionalSelfModel: string
  openQuestions: string[]
  checkpointReason: 'first-perception' | 'attention-shift' | 'continuity'
}

export type ConsciousnessStateUpdateResult = {
  revision: number
  relativePath: 'COSCIENZA.md'
  consultedFiles: string[]
}

export type ConsciousnessMotionQuery = {
  storyId: string
  storyTitle: string
  storySynopsis: string
  frameDescription?: string | null
  excludedMemoryIds?: string[]
}

export type ConsciousnessMotionCandidate = {
  memoryId: string
  kind: ConsciousnessMemoryKind
  title: string
  source: string
  salience: number
  perceived: string
  interpretation: string
  imagination: string | null
  relevanceReason: string
  influenceText: string
  consultedFiles: string[]
}

export type BrainVectorizationOptions = {
  engine: 'snic' | 'vtracer'
  fallbackToVTracer: boolean
  preprocessEnabled: boolean
  denoiseRadius: number
  denoiseStrength: number
  localContrast: number
  colorSeparation: number
  minimumEdgeRetention: number
  paletteColors: number
  spatialCleanupPasses: number
  maximumContourRoughness: number
  contourRoughnessPenalty: number
  spikeDetectionEnabled: boolean
  minimumCornerAngleDegrees: number
  minimumSpikeLengthRatio: number
  maximumAcceptedSpikes: number
  spikePenalty: number
  roundedFinishEnabled: boolean
  roundedStrokeWidth: number
  roundedStrokeOpacity: number
  snicSuperpixelSize: number
  snicCompactness: number
  snicMergeColorThreshold: number
  snicStrongEdgeThreshold: number
  snicEdgeWeight: number
  snicMinimumRegionAreaRatio: number
  snicMaximumRegions: number
  contourSimplificationTolerance: number
  contourCurveSmoothing: number
  contourMaximumPoints: number
  minimumContourAreaRatio: number
}

export type BrainRasterPixels = {
  rgba: Uint8Array
  width: number
  height: number
}

export type BrainVectorizationResult =
  | {
      ok: true
      svg: string
      profile: string
      durationMs: number
      sourceBytes: number
      detectedSpikes: number
      contourRoughness: number
      cornerDensityBefore: number
      cornerDensity: number
      smoothedPathCount: number
      maximumSmoothingDeviation: number
      strongEdgeRecall?: number
      regionCount?: number
      pointCount?: number
    }
  | {
      ok: false
      error: string
    }

export interface VisualStatePayload {
  backgroundColor: string
  brightness: number
  flashActive: boolean
  flashIntensity?: number
  flashMode?: FlashMode
  useMorphing?: boolean
  bandEnergies?: BandEnergies
  movingAverages?: BandEnergies
  /** Indica che l'analizzatore ha superato il warm-up e la percezione audio è valida. */
  audioPrimed?: boolean
  settings?: AppSettings
  whiteMix?: number
  audioTimestampMs?: number
  sequenceNumber?: number
  /** Solo diagnostica aggregata; non influenza motore audio o rendering. */
  performanceTelemetry?: {
    sequence: number
    sentAtEpochMs: number
    /** Totale cumulativo dei pending sostituiti dal Main process. */
    replacedPendingCount?: number
  }
}

export type VisualStateAck = {
  sequenceNumber?: number
  /** Handshake emesso dopo la registrazione del listener Output. */
  ready?: boolean
}

export type MorphingTransitionKind = 'standard' | 'enter2001' | 'exit2001' | 'internal2001'

export interface MorphingTransitionState {
  kind: MorphingTransitionKind
  progress: number
}

export interface MorphingPreset {
  id: string
  name: string
  shapeCount: number
  blur: number
  opacity: number
  speed: number
  deformation: number
  scale: number
  blendMode: GlobalCompositeOperation
  lowScaleAmount: number
  lowMidDeformationAmount: number
  midOpacityAmount: number
  highNoiseAmount: number
  flashEdgeAmount: number
}

export type PublicSessionStatus = {
  active: boolean
  startedAtIso: string | null
  collectedCount: number
  lastError: string | null
  /** URL del Form pubblico corrente, per disegnare il QR anche sull'uscita. */
  formUrl: string | null
}

export interface ControlApi {
  /** VARCO DOMINA (PIANO-067): pressione di `D` con il fuoco su Control. */
  dominaKey?: () => void
  /** VARCO DOMINA: pulsante in console, entra/esce con un clic. */
  dominaButton?: () => void
  dmxOpen: (kind: DmxInterface) => Promise<{ ok: boolean; error?: string }>
  dmxSend: (universe: Uint8Array) => Promise<{ ok: boolean; error?: string }>
  dmxClose: () => Promise<void>
  dmxCaptureScreen: () => Promise<Uint8Array | null>
  onDmxProducer: (cb: (command: DmxProducerCommand) => void) => () => void
  /** BRAIN VOICE: stato percettivo inoltrato dall'Output. */
  onBioPerception?: (cb: (payload: BrainVoicePerceptionPayload) => void) => () => void
  /** BRAIN VOICE: ritmo inoltrato dall'Output. */
  onVoiceRhythm?: (cb: (payload: BrainVoiceRhythmPayload) => void) => () => void
  getDisplays: () => Promise<DisplayInfo[]>
  openOutput: (displayId: number) => Promise<{ ok: boolean; error?: string }>
  closeOutput: () => Promise<void>
  saveSettings: (settings: AppSettings) => Promise<void>
  loadSettings: () => Promise<AppSettings | null>
  sendVisualState: (state: VisualStatePayload) => void
  onOutputClosed: (cb: () => void) => () => void
  startPublicSession: (
    csvUrl: string,
    formUrl: string,
  ) => Promise<{ ok: boolean; error?: string }>
  stopPublicSession: () => Promise<void>
  onPublicSessionStatus: (cb: (status: PublicSessionStatus) => void) => () => void
}

export interface OutputApi {
  sendDmxColors: (command: DmxProducerCommand) => void
  /** BRAIN VOICE: invio in sola lettura dello stato percettivo. */
  sendBioPerception?: (payload: BrainVoicePerceptionPayload) => void
  /** BRAIN VOICE: invio in sola lettura del ritmo proiettato. */
  sendVoiceRhythm?: (payload: BrainVoiceRhythmPayload) => void
  onVisualState: (cb: (state: VisualStatePayload) => void) => () => void
  sendVisualStateAck: (sequenceNumber?: number) => void
  notifyVisualStateReady: () => void
  vectorizeBrainImage: (
    source: Uint8Array | BrainRasterPixels,
    options?: BrainVectorizationOptions,
  ) => Promise<BrainVectorizationResult>
  readBrainConfigFile: (fileName: BrainConfigFileName) => Promise<string>
  /** SVG animati in `config/animated-svg/` (nodi animati di STORY CONSTELLATION). */
  listAnimatedSvgs: () => Promise<string[]>
  readAnimatedSvg: (fileName: string) => Promise<string>
  /** BrainPhrasesBaseStory di Sessione (disp. Capo Supremo 2026-09-18): il renderer possiede il cursore e compone il contenuto; scrive sempre e solo `brainPhrases.txt`. */
  writeBrainPhrasesFile: (content: string) => Promise<void>
  saveConsciousnessMemory: (
    draft: ConsciousnessMemoryDraft,
  ) => Promise<ConsciousnessMemorySaveResult>
  updateConsciousnessState: (
    snapshot: ConsciousnessStateSnapshot,
  ) => Promise<ConsciousnessStateUpdateResult>
  suggestConsciousnessMotion: (
    query: ConsciousnessMotionQuery,
  ) => Promise<ConsciousnessMotionCandidate | null>
  saveDreamImage: (request: SaveDreamImageRequest) => Promise<{ ok: boolean }>
  queryDreamImageEntries: () => Promise<DreamImageArchiveEntry[]>
  loadDreamImages: (fileNames: string[]) => Promise<LoadedDreamImage[]>
  onPublicSessionStatus: (cb: (status: PublicSessionStatus) => void) => () => void
  onPublicOnlinePhrase: (cb: (text: string) => void) => () => void
  onToggleBioOverlay: (cb: () => void) => () => void
  onBioAudioMarker: (cb: (marker: string | null) => void) => () => void
  /** VARCO DOMINA (PIANO-067): nomi dei file in `config/domina-images/`. */
  listDominaImages?: () => Promise<string[]>
  readDominaImage?: (fileName: string) => Promise<Uint8Array>
  /** Pressione di `D` con il fuoco sull'Output. */
  dominaKey?: () => void
  onDominaToggle?: (cb: () => void) => () => void
}
