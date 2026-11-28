import {
  BRAIN_RENDERER_IDS,
  isBrainRendererId,
  type AppSettings,
  type BrainRendererId,
} from '@shared/types'
import type { ImageRenderMode } from '@shared/brain/brainTypes'
import type { BrainBioRegime } from './brainBioPerception'
import { isPsicoFantasmaBundled } from '@shared/psicoFantasmaAvailability'
import { classifyMorphRelation, type MorphRelationKind } from './brainRendererMorphLibrary'

const FILTER_PSICHE_ID: BrainRendererId = 'filter-psiche'
// FLUID BIND (PIANO-066): primo gate tecnico e percettivo, solo selezione
// manuale. L'ingresso nella rotazione e nei pool di regime è una decisione
// di perimetro del Capo Supremo, da prendere dopo il collaudo.
const AUTOMATICALLY_EXCLUDED_RENDERERS = new Set<BrainRendererId>(['fluid-bind'])
// Print2D è nella rotazione story-cycle ordinaria (disp. Capo Supremo
// 2026-11-28): prima era escluso e compariva solo durante la Riattivazione.
// PIANO-040 (brief collettivo, terzo collaudo; rinominato per il brief
// "due assi" del 2026-08-28): il regime basso (`decompression`/
// `respiro-profondo`) è una whitelist, non una blacklist. Solo questi
// cinque renderer sono eleggibili. A differenza del filtro pressione GPU
// (`getPressureHint`), **non viene mai bypassata da `boosted`**: il regime
// vince sempre sull'evento tecnico (brief §13/§14 della nota Visual —
// "l'esclusione per regime deve rimanere attiva durante la Riattivazione").
const LOW_REGIME_RENDERERS = new Set<BrainRendererId>([
  'deliquescence',
  'vector-morph',
  'material-morph',
  'bauhaus-morph',
  'dream-segmentation',
  'filter-psiche',
  'psicofantasma',
  // CUT-OUT (PIANO-062): nel pool basso per decisione del Capo Supremo
  // 2026-11-10 — l'economia del movimento si adatta al respiro.
  'cut-out',
])
// DELIQUESCENCE è la grammatica del Respiro Profondo: quando il regime entra
// in `respiro-profondo` deve essere il **95% della rotazione** (Capo Supremo,
// 2026-09-01). Gli altri renderer del pool basso restano eleggibili — texture,
// il 5% — ma DELIQUESCENCE domina. Non è un rango stretto (che darebbe ~100%
// in ciclo per storia): è una quota probabilistica applicata al pick.
const LOW_REGIME_DOMINANT_ID: BrainRendererId = 'deliquescence'
const LOW_REGIME_DOMINANT_SHARE = 0.95
const REGIME_EXCLUDED_RENDERERS = new Set<BrainRendererId>(
  BRAIN_RENDERER_IDS.filter((id) => !LOW_REGIME_RENDERERS.has(id)),
)
// DELIQUESCENCE solo nel Respiro Profondo (disp. Capo Supremo 2026-11-28):
// in Decompressione il pool basso resta lo stesso, senza DELIQUESCENCE.
const DECOMPRESSION_EXCLUDED_RENDERERS = new Set<BrainRendererId>([
  ...REGIME_EXCLUDED_RENDERERS,
  'deliquescence',
])

// --- Pool proprio del RESPIRO ALTO (Item 4) ---------------------------------
//
// Strutturalmente distinto dal pool basso (`LOW_REGIME_RENDERERS`): NON una
// lista unica con override, ma insiemi espliciti e separati. Il brief Item 4
// li dichiara così.
//
//  - PRIORITARI: scorrono per primi nel mazzo, sono la grammatica del Respiro
//    Alto (Psycho2D, Fractal Spiral, Glitch-Morph, Vector-Morph, Filter-Psiche
//    in grammatica piena).
//  - COMPATIBILI NON PRIORITARI: restano eleggibili ma passano dopo i
//    prioritari — compaiono solo quando il mazzo dei prioritari è esaurito,
//    rari, non esclusi.
//  - Print2D è fra i compatibili non prioritari (disp. Capo Supremo
//    2026-11-28; prima era fuori da entrambi e passava per ultimo).
//  - DELIQUESCENCE è in `DELIQUESCENCE_OUT_OF_LOW_REGIME` — escluso dal
//    Respiro Alto, dichiarato, non emergente.
//
// Filter-Psiche e Vector-Morph appartengono anche a `LOW_REGIME_RENDERERS`:
// stessa identità, due grammatiche opposte (dark e non competitivo nel
// profondo, piena nell'alto). La differenza vive nei renderer, non qui — qui
// entrambi sono solo "eleggibili e prioritari" in alto, "eleggibili" in basso.
const HIGH_REGIME_PRIORITY_RENDERERS = new Set<BrainRendererId>([
  'psycho2d',
  'fractal-spiral-degeneration',
  'glitch-morph',
  'vector-morph',
  'filter-psiche',
])
const HIGH_REGIME_SECONDARY_RENDERERS = new Set<BrainRendererId>([
  'material-morph',
  'bauhaus-morph',
  'dream-segmentation',
  'psicofantasma',
  // CUT-OUT (PIANO-062): mazzo ordinario, non prioritario nel Respiro Alto.
  'cut-out',
  // Print2D: disp. Capo Supremo 2026-11-28.
  'print2d',
])
// DELIQUESCENCE vive SOLO nel `respiro-profondo` (dal 2026-11-28 è escluso
// anche dalla `decompression`, vedi `DECOMPRESSION_EXCLUDED_RENDERERS`). Fuori da
// lì è escluso per costruzione — dichiarato, non emergente — in tutti e tre
// gli altri regimi, per tre ragioni distinte che restano distinte:
//  - `respiro-alto`: la sua grammatica non è quella di questo asse;
//  - `unresolved`: prima che `reference` sia affidabile la sua sola presenza
//    affermerebbe una grammatica di Respiro Profondo prima che il sistema
//    possa riconoscerlo (brief Visual "due assi" §3). La restrizione
//    completa del pool conservativo di bootstrap resta voce di collaudo;
//  - `pressurized`: disp. Capo Supremo 2026-10-08. Prima la
//    pressurizzazione era l'unico regime senza alcuna esclusione — trattata
//    come un passaggio e non come uno stato con un pool proprio — e
//    DELIQUESCENCE poteva quindi essere scelto, o restare in scena,
//    attraversandola.
// Un solo insieme invece di tre singleton identici: l'esclusione è la stessa
// e divergerebbe solo per sbaglio.
const DELIQUESCENCE_OUT_OF_LOW_REGIME = new Set<BrainRendererId>(['deliquescence'])

//
// `frameRenderMode`: PsicoFantasma osserva la materia del raster al pixel e non
// regge un input a 4 step di denoising (`interlude`, 448×256). Disposizione del
// Capo Supremo (2026-09-08, PIANO-043 034-20): escluso solo su `interlude`;
// `standard`/`enhanced`/`high-quality` e i fotogrammi archiviati (modalità
// assente) sono ammessi. La selezione manuale è risolta prima di questo filtro.
function excludedForRegime(
  regime: BrainBioRegime,
  frameRenderMode?: ImageRenderMode,
): ReadonlySet<BrainRendererId> {
  const excluded = regime === 'respiro-profondo'
    ? REGIME_EXCLUDED_RENDERERS
    : regime === 'decompression'
    ? DECOMPRESSION_EXCLUDED_RENDERERS
    // `respiro-alto`, `unresolved` e `pressurized`: fuori dal regime basso
    // DELIQUESCENCE non è eleggibile. `AUTOMATICALLY_EXCLUDED_RENDERERS`
    // (oggi solo FLUID BIND, PIANO-066) resta nell'unione: deve valere
    // anche qui.
    : new Set<BrainRendererId>([
      ...AUTOMATICALLY_EXCLUDED_RENDERERS,
      ...DELIQUESCENCE_OUT_OF_LOW_REGIME,
    ])
  const psicoFantasmaBlocked = !isPsicoFantasmaBundled() || frameRenderMode === 'interlude'
  return psicoFantasmaBlocked ? new Set([...excluded, 'psicofantasma' as const]) : excluded
}

// Rango di preferenza del renderer nel regime corrente: 0 = prioritario o
// nessuna preferenza applicabile, 1 = compatibile non prioritario. Usato SOLO
// nel Respiro Alto come chiave primaria di ordinamento del mazzo, prima del
// bilanciamento per esposizione — i compatibili restano nel mazzo, in coda.
function regimePreferenceRank(
  regime: BrainBioRegime,
  id: BrainRendererId,
): number {
  if (regime !== 'respiro-alto') return 0
  if (HIGH_REGIME_PRIORITY_RENDERERS.has(id)) return 0
  if (HIGH_REGIME_SECONDARY_RENDERERS.has(id)) return 1
  // Fuori dal pool del Respiro Alto: eleggibile ma ultimo, dopo prioritari
  // e compatibili.
  return 2
}
// Bauhaus Morph e Materia Morph preparano il materiale visivo analizzando
// pixel/maschere di più sorgenti immagine per fotogramma (capabilities
// multipleImages, brainRendererRegistry.ts): sotto pressione GPU reale
// (denoising in corso, thermalScheduler) questa preparazione può accodarsi
// dietro l'inferenza e restare visibilmente ferma per secondi. FilterPsiche
// e Psycho2D non hanno mostrato lo stesso stallo nei log; finché non scelti
// per una nuova storia si preferiscono a loro sotto pressione reale.
// Dream Segmentation usa lo stesso pattern (createImageBitmap + analisi
// pixel per sorgente, capabilities.multipleImages) e va trattato allo
// stesso modo in via preventiva, non dopo aver osservato un freeze in log.
// Fractal Spiral Degeneration usa lo stesso pattern (createImageBitmap +
// analisi pixel per sorgente, ritagli per regione), stesso trattamento
// preventivo degli altri renderer ad analisi multi-sorgente.
const HEAVY_RENDERERS_UNDER_PRESSURE = new Set<BrainRendererId>([
  'bauhaus-morph',
  'material-morph',
  'dream-segmentation',
  'fractal-spiral-degeneration',
  'psicofantasma',
])
const FILTER_PSICHE_ROTATION_DURATION_MULTIPLIER = 1.5
const PERSISTENT_STORY_RENDERERS = new Set<BrainRendererId>([
  'filter-psiche',
  'material-morph',
  'vector-morph',
  'psycho2d',
  'bauhaus-morph',
  'dream-segmentation',
  'glitch-morph',
  'fractal-spiral-degeneration',
  'deliquescence',
  'psicofantasma',
  'cut-out',
])
// Un renderer persistente è un invariante onirico (filosofia.md §2): deve
// durare abbastanza da farsi riconoscere come "ciò che ritorna" (minimo 2
// fotogrammi), ma non può occupare l'intera storia — altrimenti dentro una
// singola storia non c'è alcuna alternanza visibile, solo fra storie
// diverse. Il massimo è quindi vincolato a lasciare sempre almeno un
// fotogramma per un cambio, su `BRAIN_CONFIG.renderFrameCount` fotogrammi.
const MINIMUM_PERSISTENT_HOLD_FRAMES = 2
const MAXIMUM_PERSISTENT_HOLD_FRAMES = 3
// Ciclo di Revisione (PIANO-034): durante la rielaborazione l'alternanza
// renderer deve essere più rapida ("morphing elevato tra renderer"), non
// un sistema a parte — lo stesso invariante onirico (min 2/max 3) si
// stringe a min 1/max 2.
const MINIMUM_BOOSTED_HOLD_FRAMES = 1
const MAXIMUM_BOOSTED_HOLD_FRAMES = 2
// PIANO-040 (brief §17.1, tabella): durante la Riattivazione (`boosted`) la
// velocità dell'alternanza dipende dal regime, non solo dal flag tecnico —
// PRESSURIZZATO resta 1-2 (invariato, "può dichiararsi pienamente");
// DECOMPRESSIONE rallenta a 2 fisso ("leggibile ma contenuta"); RESPIRO
// PROFONDO torna al range ordinario 2-3 ("deve mimetizzarsi"). Un regime
// sconosciuto o `unresolved` usa il comportamento oggi esistente (1-2),
// nessuna regressione per chi non passa il nuovo parametro.
const DECOMPRESSION_BOOSTED_HOLD_FRAMES = 2

// Biblioteca delle sequenze (disposizione Vice Consigliere, brief
// "Completamento della biblioteca delle sequenze" 2026-09-17): la
// compatibilità morfologica è una preferenza contestuale che si aggiunge a
// regime/eleggibilità/balanced-exposure/hold/randomizzazione, non li
// sostituisce (brief §9, §10, §11). Per questo non è una chiave di
// ordinamento primaria del mazzo (deterministica = "A quasi sempre seguito
// da B", esplicitamente vietato dal brief §11) ma una promozione
// probabilistica applicata SOLO fra candidati già competitivi per
// esposizione (la finestra in testa al mazzo già bilanciato), e solo a
// volte — mai una concatenazione obbligatoria.
const MORPH_CONTINUATION_KIND_BONUS: Record<MorphRelationKind, number> = {
  strutturale: 2,
  percettiva: 1,
  compatibilita: 0,
  rottura: 0,
}
const MORPH_CONTINUATION_CONSIDER_SHARE = 0.55
const MORPH_CONTINUATION_WINDOW = 3

export function selectBrainRendererHoldFrames(
  rendererId: BrainRendererId,
  random: () => number = Math.random,
  boosted = false,
  regime?: BrainBioRegime,
): number {
  if (!PERSISTENT_STORY_RENDERERS.has(rendererId)) return 1
  if (boosted && regime === 'decompression') {
    return DECOMPRESSION_BOOSTED_HOLD_FRAMES
  }
  // Item 4 CORREGGE l'interpretazione precedente: nel Respiro Alto "tempi
  // corti" significa velocità INTERNA dei renderer (micro-morph rapidi,
  // risposta cromatica veloce, densità), NON hold ridotto e rotazione
  // continua di renderer. La trance nasce dalla permanenza dentro
  // l'intensità — "Brain va a mille senza cambiare identità". Perciò il
  // Respiro Alto fuori Riattivazione usa il range persistente ordinario
  // [2,3]. La stretta [1,2] resta solo durante la Riattivazione (`boosted`),
  // per ogni regime tranne il Respiro Profondo che "deve mimetizzarsi".
  const useShortRange = boosted && regime !== 'respiro-profondo'
  const minimum = useShortRange ? MINIMUM_BOOSTED_HOLD_FRAMES : MINIMUM_PERSISTENT_HOLD_FRAMES
  const maximum = useShortRange ? MAXIMUM_BOOSTED_HOLD_FRAMES : MAXIMUM_PERSISTENT_HOLD_FRAMES
  const span = maximum - minimum + 1
  return minimum + Math.floor(Math.min(0.999_999, Math.max(0, random())) * span)
}

export class BrainRendererSelector {
  private activeId: BrainRendererId
  private mode: AppSettings['brainRendererMode'] = 'manual'
  private switchedAt = Number.NEGATIVE_INFINITY
  private storyId: string | null = null
  private storyDeck: BrainRendererId[] = []
  private storyDeckIndex = 0
  private rotationDeck: BrainRendererId[] = []
  private waitingDeck: BrainRendererId[] = []
  private storyHoldRemaining = 0
  private waitingHoldRemaining = 0
  private currentStoryVisited = new Map<BrainRendererId, number>()
  private readonly storyAppearances = new Map<BrainRendererId, number>()

  constructor(
    private readonly availableIds: readonly BrainRendererId[],
    initialId: BrainRendererId = 'print2d',
    private readonly random: () => number = Math.random,
    private readonly getPressureHint?: () => boolean,
    private readonly getBoostHint?: () => boolean,
    private readonly getRegime?: () => BrainBioRegime,
    private readonly getFrameRenderMode?: () => ImageRenderMode | undefined,
  ) {
    this.activeId = availableIds.includes(initialId)
      ? initialId
      : availableIds[0] ?? 'print2d'
  }

  private shuffled(ids: readonly BrainRendererId[]): BrainRendererId[] {
    const result = [...ids]
    for (let index = result.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(this.random() * (index + 1))
      ;[result[index], result[swapIndex]] = [result[swapIndex], result[index]]
    }
    return result
  }

  private currentlyExcluded(): ReadonlySet<BrainRendererId> {
    return excludedForRegime(this.getRegime?.() ?? 'unresolved', this.getFrameRenderMode?.())
  }

  private automaticIds(): BrainRendererId[] {
    const regimeExcluded = this.currentlyExcluded()
    const enabled = this.availableIds.filter(
      (id) => !AUTOMATICALLY_EXCLUDED_RENDERERS.has(id) && !regimeExcluded.has(id),
    )
    return enabled.length > 0 ? enabled : [...this.availableIds]
  }

  private regimeAllows(id: BrainRendererId): boolean {
    return !this.currentlyExcluded().has(id)
  }

  /**
   * Un mazzo può essere stato costruito nel regime precedente. Perciò il
   * filtro non vive soltanto in `storyCycleIds()`: viene riapplicato al
   * punto d'uso e sostituisce subito anche l'attivo diventato ineleggibile.
   * Il boost non partecipa alla decisione: il regime resta l'autorità finale.
   */
  private reconcileCurrentRegime(now: number): boolean {
    const regimeExcluded = this.currentlyExcluded()
    if (regimeExcluded.size === 0) return false

    this.waitingDeck = this.waitingDeck.filter((id) => !regimeExcluded.has(id))
    this.rotationDeck = this.rotationDeck.filter((id) => !regimeExcluded.has(id))
    if (this.storyDeck.length > 0) {
      const consumed = this.storyDeck.slice(0, this.storyDeckIndex + 1)
      const remaining = this.storyDeck
        .slice(this.storyDeckIndex + 1)
        .filter((id) => !regimeExcluded.has(id))
      this.storyDeck = [...consumed, ...remaining]
    }
    if (this.regimeAllows(this.activeId)) return false

    if (this.mode === 'story-cycle') {
      this.storyDeck = this.balancedStoryDeck(this.activeId)
      this.storyDeckIndex = 0
      this.activeId = this.applyLowRegimeDominance(this.storyDeck[0] ?? FILTER_PSICHE_ID)
      this.storyHoldRemaining = this.storyHoldForActive()
    } else {
      this.activeId = this.automaticIds()[0] ?? FILTER_PSICHE_ID
      this.rotationDeck = []
    }
    this.switchedAt = now
    return true
  }

  private storyCycleIds(): BrainRendererId[] {
    const boosted = this.getBoostHint?.() ?? false
    // L'esclusione per regime NON dipende da `boosted`: il regime vince
    // sempre sull'evento tecnico (brief §13/§14 della nota Visual), a
    // differenza del filtro pressione GPU qui sotto.
    const regimeExcluded = this.currentlyExcluded()
    const excluded = new Set<BrainRendererId>([...AUTOMATICALLY_EXCLUDED_RENDERERS, ...regimeExcluded])
    const enabled = this.availableIds.filter((id) => !excluded.has(id))
    const base = enabled.length > 0 ? enabled : this.automaticIds()
    // Segnalato dal Capo Supremo (log reali): durante la Riattivazione il
    // filtro pressione escludeva sistematicamente i renderer pesanti
    // (incluso Fractal Spiral Degeneration), perché l'alternanza rapidissima
    // della Riattivazione stessa (min/max hold 1-2 fotogrammi) genera gap RAF
    // che il thermalScheduler legge come pressione reale — la generazione è
    // comunque sospesa durante la Riattivazione (PIANO-034), quindi non c'è
    // vera contesa GPU da denoising da proteggere qui. La garanzia di
    // copertura completa (tutti i renderer visti almeno una volta) vale più
    // del filtro pressione in questa fase.
    if (boosted) return base
    if (!this.getPressureHint?.()) return base
    const light = base.filter((id) => !HEAVY_RENDERERS_UNDER_PRESSURE.has(id))
    return light.length > 0 ? light : base
  }

  private beginDeckWith(activeId: BrainRendererId): void {
    const automaticIds = this.storyCycleIds()
    const first = automaticIds.includes(activeId)
      ? activeId
      : automaticIds[0] ?? activeId
    const remaining = automaticIds.filter((id) => id !== first)
    this.storyDeck = [first, ...this.shuffled(remaining)]
    this.storyDeckIndex = 0
  }

  private exposureWeight(id: BrainRendererId): number {
    return (this.storyAppearances.get(id) ?? 0) +
      (this.currentStoryVisited.get(id) ?? 0)
  }

  private weightedDeck(
    ids: readonly BrainRendererId[],
    avoidedId: BrainRendererId,
  ): BrainRendererId[] {
    // Item 4: nel Respiro Alto il rango di preferenza è la chiave PRIMARIA —
    // i prioritari scorrono per primi, i compatibili non prioritari restano
    // nel mazzo ma in coda (rari, non esclusi). Il bilanciamento per
    // esposizione resta come chiave secondaria, invariato negli altri regimi.
    const regime = this.getRegime?.() ?? 'unresolved'
    const randomized = this.shuffled(ids)
    const deck = randomized.sort((left, right) =>
      (regimePreferenceRank(regime, left) - regimePreferenceRank(regime, right)) ||
      (this.exposureWeight(left) - this.exposureWeight(right)),
    )
    if (deck.length > 1 && deck[0] === avoidedId) {
      const firstRank = regimePreferenceRank(regime, deck[0])
      const firstCount = this.exposureWeight(deck[0])
      const replacementIndex = deck.findIndex(
        (id) =>
          id !== avoidedId &&
          regimePreferenceRank(regime, id) === firstRank &&
          this.exposureWeight(id) === firstCount,
      )
      if (replacementIndex > 0) {
        ;[deck[0], deck[replacementIndex]] = [deck[replacementIndex], deck[0]]
      }
    }
    this.applyMorphContinuationBias(deck, avoidedId)
    return deck
  }

  /**
   * Promuove in testa, con probabilità moderata e solo entro la finestra
   * già competitiva per esposizione, una continuazione morfologicamente
   * coerente con `fromId` (il renderer da cui ci si allontana). Non tocca
   * il mazzo se non trova nulla di compatibile nella finestra, o se il dado
   * non lo consente questa volta — cosi' la stessa coppia non diventa mai
   * una concatenazione fissa (brief §7, §11).
   */
  private applyMorphContinuationBias(
    deck: BrainRendererId[],
    fromId: BrainRendererId,
  ): void {
    if (deck.length < 2) return
    if (this.random() >= MORPH_CONTINUATION_CONSIDER_SHARE) return
    const windowEnd = Math.min(deck.length, MORPH_CONTINUATION_WINDOW)
    let bestIndex = -1
    let bestBonus = 0
    for (let index = 1; index < windowEnd; index += 1) {
      const candidate = deck[index]
      if (candidate === fromId) continue
      const bonus = MORPH_CONTINUATION_KIND_BONUS[classifyMorphRelation(fromId, candidate)]
      if (bonus > bestBonus) {
        bestBonus = bonus
        bestIndex = index
      }
    }
    if (bestIndex > 0) {
      const [chosen] = deck.splice(bestIndex, 1)
      deck.unshift(chosen)
    }
  }

  private balancedStoryDeck(avoidedId: BrainRendererId): BrainRendererId[] {
    return this.weightedDeck(this.storyCycleIds(), avoidedId)
  }

  /**
   * Quota di dominanza del Respiro Profondo (Capo Supremo, 2026-09-01):
   * DELIQUESCENCE è il ~95% della rotazione. Applicata al pick del mazzo:
   * con probabilità `LOW_REGIME_DOMINANT_SHARE` il renderer è DELIQUESCENCE
   * (se eleggibile); nel resto, se il mazzo aveva già scelto DELIQUESCENCE
   * si forza un altro renderer del pool basso — così la quota resta ~95/5,
   * non ~99/1. Fuori da `respiro-profondo` è un no-op.
   */
  private applyLowRegimeDominance(deckPick: BrainRendererId): BrainRendererId {
    if ((this.getRegime?.() ?? 'unresolved') !== 'respiro-profondo') return deckPick
    if (!this.availableIds.includes(LOW_REGIME_DOMINANT_ID)) return deckPick
    if (!this.regimeAllows(LOW_REGIME_DOMINANT_ID)) return deckPick
    if (this.random() < LOW_REGIME_DOMINANT_SHARE) return LOW_REGIME_DOMINANT_ID
    if (deckPick !== LOW_REGIME_DOMINANT_ID) return deckPick
    const others = this.storyCycleIds().filter((id) => id !== LOW_REGIME_DOMINANT_ID)
    return others.length > 0
      ? others[Math.floor(this.random() * others.length)]
      : deckPick
  }

  private recordExposure(id: BrainRendererId, frames: number): void {
    this.currentStoryVisited.set(
      id,
      (this.currentStoryVisited.get(id) ?? 0) + frames,
    )
  }

  private rotationDuration(baseInterval: number): number {
    return this.activeId === FILTER_PSICHE_ID
      ? baseInterval * FILTER_PSICHE_ROTATION_DURATION_MULTIPLIER
      : baseInterval
  }

  private closeStoryUsage(): void {
    for (const [id, framesShown] of this.currentStoryVisited) {
      this.storyAppearances.set(id, (this.storyAppearances.get(id) ?? 0) + framesShown)
    }
    this.currentStoryVisited.clear()
  }

  private storyHoldForActive(): number {
    return selectBrainRendererHoldFrames(
      this.activeId,
      this.random,
      this.getBoostHint?.() ?? false,
      this.getRegime?.(),
    ) - 1
  }

  private nextRotationId(): BrainRendererId {
    this.rotationDeck = this.rotationDeck.filter((id) => this.regimeAllows(id))
    if (this.rotationDeck.length === 0) {
      const candidates = this.automaticIds().filter((id) => id !== this.activeId)
      this.rotationDeck = this.shuffled(candidates)
    }
    return this.rotationDeck.shift() ?? this.activeId
  }

  beginStory(storyId: string, settings?: AppSettings): void {
    if (this.storyId === storyId) return
    this.closeStoryUsage()
    this.storyId = storyId
    this.waitingDeck = []
    this.waitingHoldRemaining = 0
    this.storyDeckIndex = 0
    this.storyDeck = this.balancedStoryDeck(this.activeId)
    if (settings?.brainRendererMode === 'story-cycle') {
      this.activeId = this.applyLowRegimeDominance(this.storyDeck[0] ?? this.activeId)
      this.storyHoldRemaining = this.storyHoldForActive()
      this.recordExposure(this.activeId, this.storyHoldRemaining + 1)
      this.mode = 'story-cycle'
      this.switchedAt = Number.NEGATIVE_INFINITY
    }
  }

  advanceStoryRenderer(
    storyId: string,
    settings: AppSettings,
    now: number,
  ): boolean {
    if (settings.brainRendererMode !== 'story-cycle') return false
    if (this.storyId !== storyId) this.beginStory(storyId, settings)
    if (this.reconcileCurrentRegime(now)) return true
    if (this.storyDeck.length === 0) this.beginDeckWith(this.activeId)
    if (this.storyHoldRemaining > 0) {
      this.storyHoldRemaining -= 1
      return false
    }
    if (this.storyDeckIndex >= this.storyDeck.length - 1) {
      if (!this.getBoostHint?.()) return false
      // Riattivazione: la storia sintetica dura molto più a lungo di una
      // storia normale (fino a 3 giri delle immagini scelte) — il mazzo
      // si rifornisce da solo invece di fermarsi sull'ultimo renderer,
      // così l'alternanza continua per l'intera durata.
      this.storyDeck = [...this.storyDeck, ...this.shuffled(this.storyCycleIds())]
    }
    this.storyDeckIndex += 1
    this.activeId = this.applyLowRegimeDominance(this.storyDeck[this.storyDeckIndex])
    this.storyHoldRemaining = this.storyHoldForActive()
    this.recordExposure(this.activeId, this.storyHoldRemaining + 1)
    this.switchedAt = now
    return true
  }

  advanceWaitingRenderer(settings: AppSettings, now: number): boolean {
    if (settings.brainRendererMode !== 'story-cycle') return false
    if (this.reconcileCurrentRegime(now)) return true
    const automaticIds = this.storyCycleIds()
    if (automaticIds.length <= 1) return false
    if (this.waitingHoldRemaining > 0) {
      this.waitingHoldRemaining -= 1
      return false
    }
    if (this.waitingDeck.length === 0) {
      this.waitingDeck = this.weightedDeck(
        automaticIds.filter((id) => id !== this.activeId),
        this.activeId,
      )
    }
    const nextId = this.waitingDeck.shift()
    if (!nextId) return false
    const picked = this.applyLowRegimeDominance(nextId)
    if (picked === this.activeId) {
      // La dominanza del Respiro Profondo vuole DELIQUESCENCE di nuovo: non è
      // un cambio, ma va rinnovato l'hold per non ri-tirare il dado ogni
      // fotogramma.
      this.waitingHoldRemaining = this.storyHoldForActive()
      return false
    }
    this.activeId = picked
    this.waitingHoldRemaining = this.storyHoldForActive()
    this.recordExposure(this.activeId, this.waitingHoldRemaining + 1)
    this.switchedAt = now
    return true
  }

  // Segnalato dal Capo Supremo (log reali, Riattivazione 2026-08-25): un
  // renderer che fallisce il proprio controllo qualità (es. Vector Morph,
  // "meno di cinque forme riconoscibili") non recupera da solo — la rete di
  // sicurezza di `brainRendererHost.ts` copre lo schermo, ma senza questo
  // metodo il mazzo restava fermo sull'entrata fallita per l'intera durata
  // residua del fotogramma (fino a ~20s), lasciando la rete di sicurezza
  // (Print2D durante la Riattivazione) esposta molto più a lungo del
  // previsto. Fa avanzare subito il mazzo, azzerando l'hold residuo, così
  // la prossima `getRendererId` restituisce un nuovo renderer nel giro di
  // pochi fotogrammi invece che al prossimo cambio immagine.
  reportRendererFailure(
    failedId: BrainRendererId,
    settings: AppSettings,
    now: number,
  ): void {
    if (settings.brainRendererMode !== 'story-cycle') return
    if (this.activeId !== failedId) return
    if (this.storyId === null) return
    this.storyHoldRemaining = 0
    this.advanceStoryRenderer(this.storyId, settings, now)
  }

  /** Renderer eleggibili per lo stato/regime corrente (whitelist di regime,
   * regola Print2D ordinario/Riattivazione, filtro pressione GPU) — la stessa
   * base con cui il selettore costruisce i mazzi. Esposta per la rete di
   * sicurezza dell'host: quando un renderer fallisce il proprio QC, il
   * sostituto va scelto a caso QUI dentro, non fissato su FilterPsiche.
   * Nessun pool nuovo. */
  eligibleRenderers(): BrainRendererId[] {
    return this.storyCycleIds()
  }

  resolve(settings: AppSettings, now: number): BrainRendererId {
    const requested = isBrainRendererId(settings.brainRendererId) &&
      this.availableIds.includes(settings.brainRendererId)
      ? settings.brainRendererId
      : this.availableIds[0] ?? 'print2d'
    const modeChanged = this.mode !== settings.brainRendererMode
    this.mode = settings.brainRendererMode

    if (this.mode === 'manual') {
      if (this.activeId !== requested || modeChanged) {
        this.activeId = requested
        this.switchedAt = now
      }
      return this.activeId
    }

    this.reconcileCurrentRegime(now)

    if (this.mode === 'story-cycle') {
      if (this.storyDeck.length === 0) {
        this.beginDeckWith(this.activeId)
        if (AUTOMATICALLY_EXCLUDED_RENDERERS.has(this.activeId)) {
          this.activeId = this.storyDeck[0] ?? this.activeId
        }
      } else if (modeChanged) {
        this.activeId = this.storyDeck[this.storyDeckIndex] ?? this.activeId
      }
      this.switchedAt = now
      return this.activeId
    }

    if (modeChanged || !Number.isFinite(this.switchedAt)) {
      const automaticIds = this.automaticIds()
      this.activeId = automaticIds.includes(requested)
        ? requested
        : automaticIds[0] ?? requested
      this.switchedAt = now
      this.rotationDeck = []
      return this.activeId
    }
    const interval = Math.max(10_000, Math.min(120_000, settings.brainRendererRotationMs))
    if (this.automaticIds().length > 1) {
      let elapsed = now - this.switchedAt
      while (elapsed >= this.rotationDuration(interval)) {
        const duration = this.rotationDuration(interval)
        this.activeId = this.nextRotationId()
        this.switchedAt += duration
        elapsed -= duration
      }
    }
    return this.activeId
  }
}
