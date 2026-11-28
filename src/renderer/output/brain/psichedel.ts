import type {
  DreamFrame,
  DreamStory,
  PsychedelScene,
} from '@shared/brain/brainTypes'
import { brainLog, brainWarn } from './brainLog'
import type { PsychedelVectorizer } from './brainVectorQuality'
import type {
  ImageRenderMode,
  PsychedelImageGenerator,
} from './psychedelImageGenerator'
import { BrainImageWorkerClient } from './brainImageWorkerClient'
import { BRAIN_PHRASES, storyCharacterNames, withoutCharacterNames } from './brainPhrases'
import { BRAIN_CONFIG } from '@shared/brain/brainConfig'
import type { BrainInferenceScheduler } from './brainThermalScheduler'
import { deriveOneiricPhase, type OneiricPhase } from '@shared/brain/dreamRevisionCycle'

/** Immagini vere minime prima di riempire con copie a deadline scaduta. */
export const MIN_REAL_FRAMES_BEFORE_DEADLINE_REUSE = 2

export type PsychedelRasterPreview = {
  storyId: string
  frameId: string
  frameTitle: string
  dreamMeaning: string
  attempt: number
  mode: ImageRenderMode
  model: string
  blob: Blob
}

const RASTER_FALLBACK_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">' +
  '<rect width="640" height="360" fill="#050005"/></svg>'

// Qualità/denoising per fase onirica (lettera Vice Consigliere §8-§9): Soglia
// e Condensazione sono le due immagini obbligatoriamente forti della storia
// (fondano il campo percettivo / manifestano il massimo carico immaginativo)
// e usano il profilo di risoluzione piena; Metamorfosi ed Eco tollerano
// instabilità e rarefazione come parte del proprio linguaggio e usano il
// profilo intermedio — mai una nomenclatura nuova, solo i 4 profili già
// implementati in `psychedelImageGenerator.ts`.
export function frameRenderModeForPhase(phase: OneiricPhase): ImageRenderMode {
  return phase === 'soglia' || phase === 'condensazione' ? 'high-quality' : 'enhanced'
}

function hashSeed(value: string): number {
  let hash = 2166136261
  for (let index = 0; index < value.length; index++) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function isPsychedelInfrastructureError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  return /webgpu|webassembly|wasm|backend|tokenizer|caricamento del modello|verifica webgpu|fetch|download modello|modello locale assente/i.test(message)
}

export function isPsychedelMemoryPressureError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error)
  return /out of memory|memory limit|memory allocation|failed to allocate|bad_alloc|tile memory|gpu device lost/i.test(
    message,
  )
}

export function abstractPsychedelCue(text: string): string {
  const translations: Array<[RegExp, string]> = [
    [
      /(?<!\p{L})(?:fabbrica|fabbriche|stabilimento|stabilimenti|factory|factories|industrial plants?)(?!\p{L})/giu,
      'industrial matter',
    ],
    [
      /(?<!\p{L})(?:casa|case|edificio|edifici|palazzo|palazzi|grattacielo|grattacieli|houses?|buildings?|skyscrapers?)(?!\p{L})/giu,
      'enclosed living forms',
    ],
    [
      /(?<!\p{L})(?:città|villaggio|villaggi|metropoli|cities|city|villages?|towns?)(?!\p{L})/giu,
      'collective field',
    ],
    [
      /(?<!\p{L})(?:architettura|facciata|facciate|stanza|stanze|interno|interni|architecture|facades?|rooms?|interiors?)(?!\p{L})/giu,
      'layered surface',
    ],
    [
      /(?<!\p{L})(?:strada|strade|vicolo|vicoli|piazza|piazze|streets?|roads?|alleys|squares?)(?!\p{L})/giu,
      'flowing paths',
    ],
    [
      /(?<!\p{L})(?:serra|serre|greenhouses?)(?!\p{L})/giu,
      'translucent habitat',
    ],
    [
      /(?<!\p{L})(?:ciminiera|ciminiere|chimneys?|smokestacks?)(?!\p{L})/giu,
      'vertical traces',
    ],
    [
      /(?<!\p{L})(?:macchina|macchine|machinery|machines?)(?!\p{L})/giu,
      'mechanical organism',
    ],
    [
      /(?<!\p{L})(?:biblioteca|biblioteche|library|libraries)(?!\p{L})/giu,
      'archive of floating memory symbols',
    ],
    [
      /(?<!\p{L})(?:libro|libri|book|books)(?!\p{L})/giu,
      'memory fragments',
    ],
    [
      /(?<!\p{L})(?:civiltà|civilization|civilizations)(?!\p{L})/giu,
      'ancient collective trace',
    ],
  ]
  return translations
    .reduce((result, [pattern, replacement]) => result.replace(pattern, replacement), text)
    .replace(/\s+/g, ' ')
    .trim()
}

export const PSYCHEDEL_STYLE_DIRECTIONS = [
  'Narrative realism with one recognizable organic subject in a coherent landscape.',
  'Precise figurative realism with restrained details and a readable central action.',
  'Solid objects, lucid physical space, long shadows and quiet human tension.',
  'Naturalistic study built around one identifiable organism or physical object.',
  'Cinematic realism with a clear foreground subject, middle ground and distant depth.',
] as const

const FIGURE_TERMS =
  /\b(?:lei|lui|persona|personaggio|protagonista|figura|donna|uomo|ragazza|ragazzo|bambina|bambino|custode|operaia|operaio|sciamano|sciamana|linguista|pensatore|pensatori|viaggiatore|viaggiatrice|abitante|abitanti|creatura|aliena|alieno|presenza|corpo|volto|mani|essere|she|her|he|him|human|person|character|protagonist|figure|woman|man|girl|boy|guardian|worker|shaman|linguist|thinker|thinkers|traveler|inhabitant|inhabitants|creature|alien|presence|body|face|hands|being)\b/iu

const UNUSUAL_FIGURE_TERMS =
  /\b(?:creatura|aliena|alieno|presenza|fantasma|fantasmi|spettro|spettri|ombra|ombre|ibrido|mutante|essere non umano|creature|alien|presence|phantom|phantoms|ghost|ghosts|specter|specters|shadow|shadows|hybrid|mutant|nonhuman being)\b/iu

const NON_FIGURE_SENTENCE_STARTS = new Set([
  'Il',
  'La',
  'Lo',
  'Un',
  'Una',
  'Nel',
  'Nella',
  'Quando',
  'Dopo',
  'Prima',
  'Ogni',
  'Due',
  'Segnale',
  'Bosco',
  'Luce',
  'Materia',
  'Memoria',
  'Tempo',
  'Rito',
  'Forma',
  'Radici',
  'Alberi',
])

export function hasNonTrivialFigure(text: string): boolean {
  if (FIGURE_TERMS.test(text)) return true
  const firstWord = text.trim().match(/^\p{Lu}[\p{L}'’-]*/u)?.[0]
  return !!firstWord && firstWord.length >= 3 && !NON_FIGURE_SENTENCE_STARTS.has(firstWord)
}

export function hasUnusualFigure(text: string): boolean {
  return UNUSUAL_FIGURE_TERMS.test(text)
}

export function downgradeModeUnderPressure(
  mode: ImageRenderMode,
): ImageRenderMode {
  if (mode === 'high-quality' || mode === 'enhanced') return 'standard'
  if (mode === 'standard') return 'interlude'
  return mode
}

export class PsychedelInfrastructureError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options)
    this.name = 'PsychedelInfrastructureError'
  }
}

// Mai il titolo del fotogramma come ripiego: «Soglia» o «Apertura» non sono
// un prompt, e un fotogramma senza testo va rifiutato, non inventato.
function frameVisualText(frame: DreamFrame): string {
  return frame.imagePrompt?.trim() || frame.description.trim()
}

/**
 * Prompt raster: descrizione del momento corrente + soggetto della storia.
 *
 * CHI SOGNA NON È STABLE DIFFUSION (disp. Capo Supremo 2026-10-11, testo
 * originale): «si passano concetti da una immagine ad un'altra dentro stable
 * diffusion: non è il modo giusto di fare le cose, l'echo e tutti quei
 * problemi lì sono problemi cognitivi, non riguardano il generatore di
 * immagini, chi genera connessioni è chi vede le immagini, l'influenza delle
 * varie parti deve contendersi fino a definire il prompt. Non mettiamo troppe
 * barriere nel prompt, lasciamolo libero, manteniamo magari molto ad alto
 * livello il discorso del soggetto» — «chi sogna non è Stable Diffusion».
 *
 * Ritirati quindi dal raster `VISUAL CONTEXT` (testo dei fotogrammi
 * precedenti, disp. 2026-10-08) e l'etichetta di fase `CURRENT MOMENT n/4 —
 * FASE` (richiamo 2026-10-08): passavano concetti fra immagini dentro il
 * generatore e producevano coppie di fotogrammi simili. Chi guarda le
 * immagini è Brain (precisazione del Capo Supremo): fasi, eco e continuità
 * sono lavoro cognitivo suo, a monte (storia, Visual Plan,
 * `ONEIRIC_PHASE_BRIEF`); resta soltanto il soggetto (`INVARIANT`), ad alto
 * livello.
 *
 * NESSUNA INGERENZA CROMATICA (filosofia.md §2.2): nessuna direzione di
 * colore né famiglia cromatica.
 */
/**
 * Disposizione del Capo Supremo 2026-10-19: negli episodi nati da una frase
 * del pubblico, evitare di rappresentare bambini quando la scena, quella
 * precedente o quella successiva sono esplicite. Per quella immagine i
 * termini qui sotto entrano nel negative prompt.
 */
export const CHILD_SAFETY_NEGATIVE_TERMS =
  'child, children, kid, young girl, young boy'

// PIANO-053: il riconoscimento dell'esplicito vive soltanto al confine con
// il generatore immagini. Coscienza Onirica e Qwen non lo usano per
// classificare, correggere o ripristinare testi.
const CHILD_SAFETY_EXPLICIT_ACTION_TERMS =
  /(?:\bsesso(?:\s+orale|\s+anale|\s+vaginale|\s+di\s+gruppo)?\b|\bsex(?:ual|\s+toy|\s+toys|\s+act|\s+acts|\s+scene|\s+scenes|\s+oral|\s+group)?\b|\bpenetrazion\w*\b|\bpenetrat\w*\b|\bmasturb\w*\b|\borgasm\w*\b|\bstimolazion\w*\b|\bstimulat\w*\b|\brapport[oi]\s+sessual\w*\b|\bintercourse\b|\boral\s+(?:pleasure|contact|activity|stimulation)\b|\b(?:anal|vaginal|genital)\s+(?:sex|contact|stimulation|play)\b|\bfellati\w*\b|\bcunniling\w*\b|\bblow\s*job\w*\b|\bhand\s*job\w*\b|\bfinger(?:ing|ed|s)?\b|\bsex\s*toy\w*\b|\bdildo\w*\b|\bvibrator\w*\b|\bclimax(?:es|ed|ing)?\b)/iu

const CHILD_SAFETY_EXPLICIT_CONTEXT_TERMS =
  /(?:\beccitazion\w*\b|\barousal\b|\bpiacere\b|\bpleasure\b|\bintimit\w*\b|\bintimacy\b)/iu

function containsChildSafetySexualContext(text: string): boolean {
  return (
    CHILD_SAFETY_EXPLICIT_ACTION_TERMS.test(text) ||
    CHILD_SAFETY_EXPLICIT_CONTEXT_TERMS.test(text)
  )
}

// Il blocco d'emergenza usa soltanto azioni sessuali esplicite. I falsi
// positivi storici della protezione bambini (`finger(s)`, `pleasure`,
// `intimacy`) non possono impedire la generazione di un'immagine innocua.
const EXPLICIT_IMAGE_TERMS =
  /(?:\bsesso(?:\s+orale|\s+anale|\s+vaginale|\s+di\s+gruppo)?\b|\bsex(?:ual|\s+toy|\s+toys|\s+act|\s+acts|\s+scene|\s+scenes|\s+oral|\s+group)?\b|\bpenetrazion\w*\b|\bpenetrat\w*\b|\bmasturb\w*\b|\borgasm\w*\b|\bstimolazion\w*\b|\bstimulat\w*\b|\brapport[oi]\s+sessual\w*\b|\bintercourse\b|\boral\s+(?:pleasure|contact|activity|stimulation)\b|\b(?:anal|vaginal|genital)\s+(?:sex|contact|stimulation|play)\b|\bfellati\w*\b|\bcunniling\w*\b|\bblow\s*job\w*\b|\bhand\s*job\w*\b|\bsex\s*toy\w*\b|\bdildo\w*\b|\bvibrator\w*\b|\bclimax(?:es|ed|ing)?\b)/iu

export function containsExplicitImageContent(text: string): boolean {
  return EXPLICIT_IMAGE_TERMS.test(text)
}

export function childSafetyNegativePrompt(
  story: DreamStory,
  frameIndex: number,
  enabled = true,
): string {
  if (!enabled || !story.onlineSourceText) return ''
  const nearby = story.frames.slice(Math.max(0, frameIndex - 1), frameIndex + 2)
  return nearby.some((frame) =>
    containsChildSafetySexualContext(frame.imagePrompt ?? frame.description))
    ? CHILD_SAFETY_NEGATIVE_TERMS
    : ''
}

export function buildPsychedelImagePrompt(
  story: DreamStory,
  frame: DreamFrame,
  _attempt = 0,
  _mode: ImageRenderMode = 'standard',
): string {
  void _attempt
  void _mode
  const framePrompt = frameVisualText(frame)
  if (!framePrompt) {
    throw new Error(
      `prompt raster rifiutato: fotogramma "${frame.id}" della storia "${story.id}" non ha testo utilizzabile`,
    )
  }
  // Stable Diffusion non conosce i nomi dei personaggi: «Sal Paradise» diventa
  // «sal» + «paradise». Arrivano solo le descrizioni (disp. Capo Supremo
  // 2026-11-06), Soglia compresa.
  const promptParts = [withoutCharacterNames(framePrompt, storyCharacterNames(BRAIN_PHRASES))]
  if (story.invariant?.trim()) {
    promptParts.push(`INVARIANT: ${story.invariant.trim()}`)
  }
  return promptParts.join('\n\n')
}

/** Sotto questo margine dalla deadline la passata sui volti non parte. */
const FACE_PASS_MIN_REMAINING_MS = 20_000

export class Psichedel {
  private readonly retainedScenes = new Map<string, Map<string, PsychedelScene>>()
  private readonly generationRounds = new Map<string, number>()
  private highQualityAvailable = true

  constructor(
    private readonly imageGenerator: PsychedelImageGenerator = new BrainImageWorkerClient(),
    _vectorizer?: PsychedelVectorizer,
    private readonly onRaster?: (preview: PsychedelRasterPreview) => void,
    // Il ritorno di `active: true` può essere una Promise: il chiamante la
    // usa come semaforo — arma il passthrough visivo (flash/glitch/mix) e
    // attende che sia già in scena PRIMA che l'inferenza GPU parta
    // davvero, invece di mascherare uno stallo già iniziato (segnalato
    // dal Capo Supremo: il mix scattava sempre a lag già in corso).
    private readonly onImageGenerationState?: (active: boolean) => void | Promise<void>,
    private readonly inferenceScheduler?: BrainInferenceScheduler,
  ) {}

  private runInference<T>(task: () => Promise<T>): Promise<T> {
    return this.inferenceScheduler?.run(task) ?? task()
  }

  /**
   * Seconda passata sui volti (PIANO-063) come inferenza a sé: attende il
   * permesso dello scheduler termico (pausa e gap RAF) come ogni altra. La
   * scena esce una volta sola, già rifinita: nessun viso cambia a schermo.
   * Deadline vicina o errore → l'immagine resta quella non rifinita.
   */
  private async refineFaces(
    raster: { blob: Blob; faceCount?: number },
    prompt: string,
    seed: number,
    deadlineAt: number,
    extraNegativePrompt: string | undefined,
    context: { storyId: string; frameId: string },
  ): Promise<Blob> {
    const refine = this.imageGenerator.refineFaces?.bind(this.imageGenerator)
    if (!refine || !raster.faceCount) return raster.blob
    try {
      const refined = await this.runInference(async () => {
        const remainingMs = deadlineAt - performance.now()
        if (remainingMs < FACE_PASS_MIN_REMAINING_MS) return null
        await this.onImageGenerationState?.(true)
        try {
          return await refine(
            raster.blob,
            prompt,
            seed,
            Number.isFinite(remainingMs) ? remainingMs : BRAIN_CONFIG.imageGenerationTimeoutMs,
            extraNegativePrompt,
          )
        } finally {
          this.onImageGenerationState?.(false)
        }
      })
      if (!refined) {
        brainLog('psichedel', 'passata volti saltata: deadline vicina', context)
        return raster.blob
      }
      brainLog('psichedel', 'passata volti completata', {
        ...context,
        refinedFaces: refined.faceCount ?? 0,
        durationMs: Math.round(refined.durationMs),
      })
      return refined.blob
    } catch (error) {
      brainWarn('psichedel', 'passata volti fallita; tengo il raster non rifinito', {
        ...context,
        error,
      })
      return raster.blob
    }
  }

  async generate(
    story: DreamStory,
    deadlineAt: number = Number.POSITIVE_INFINITY,
    onSceneReady?: (scene: PsychedelScene, frameIndex: number) => void,
    getPressureHint?: () => boolean,
    childSafetyNegativePromptEnabled = true,
    blockExplicitImages = false,
  ): Promise<PsychedelScene[]> {
    const scenesByFrame = this.retainedScenes.get(story.id) ?? new Map<string, PsychedelScene>()
    this.retainedScenes.set(story.id, scenesByFrame)
    const baseSeed = hashSeed(`${story.title}|${story.synopsis}`)
    const deadlineCopies = new Set<string>()
    brainLog('psichedel', 'profili qualità selezionati per fase onirica', {
      storyId: story.id,
      phases: story.frames.map((_frame, index) =>
        deriveOneiricPhase(index, story.frames.length),
      ),
    })
    const generationRound = this.generationRounds.get(story.id) ?? 0
    this.generationRounds.set(story.id, generationRound + 1)
    brainLog('psichedel', 'pipeline raster AI → Canvas 2D avviata', {
      storyId: story.id,
      model: BRAIN_CONFIG.imageModelId,
      renderer: 'Canvas 2D raster a strisce',
      frames: story.frames.length,
      baseSeed,
      generationRound: generationRound + 1,
    })

    try {
      for (let index = 0; index < story.frames.length; index++) {
        const frame = story.frames[index]
        if (scenesByFrame.has(frame.id)) {
          brainLog('psichedel', `fotogramma raster ${index + 1} già pronto; riuso risultato`)
          continue
        }

        // Deadline: si riusano immagini già pronte solo se ce ne sono almeno
        // due vere, la stessa soglia per entrare in un nodo, e si alternano.
        // Con una sola, la storia finiva con quattro copie della stessa
        // immagine dentro il nodo, mentre i denoising successivi andavano
        // alla storia dopo (log 2026-11-21 14:28:40 e 14:32:12; collaudo del
        // Capo Supremo: «sessioni con UNA immagine sola dentro un nodo»).
        const realScenes = [...scenesByFrame.entries()]
          .filter(([frameId]) => !deadlineCopies.has(frameId))
          .map(([, realScene]) => realScene)
        if (performance.now() >= deadlineAt && realScenes.length >= MIN_REAL_FRAMES_BEFORE_DEADLINE_REUSE) {
          const reusableScene = realScenes[index % realScenes.length]
          if (reusableScene) {
            const deadlineScene: PsychedelScene = {
              frameId: frame.id,
              description: `${frame.title}: ${frame.description}`,
              svg: reusableScene.svg,
              raster: reusableScene.raster,
              renderMode: reusableScene.renderMode,
            }
            scenesByFrame.set(frame.id, deadlineScene)
            deadlineCopies.add(frame.id)
            onSceneReady?.(deadlineScene, index)
            brainWarn(
              'psichedel',
              'deadline produzione raggiunta; riuso un fotogramma raster già pronto',
              {
                storyId: story.id,
                frameId: frame.id,
                deadlineAt,
                generatedFrames: realScenes.length,
              },
            )
            continue
          }
        }

        let scene: PsychedelScene | null = null
        let lastError: unknown = null
        const phase = deriveOneiricPhase(index, story.frames.length)
        const targetMode = frameRenderModeForPhase(phase)
        const progressiveLiveGeneration = Number.isFinite(deadlineAt)
        const baseScheduledMode: ImageRenderMode =
          targetMode === 'high-quality' && progressiveLiveGeneration
            ? 'enhanced'
            : targetMode === 'high-quality' && !this.highQualityAvailable
              ? 'enhanced'
              : targetMode
        const underPressure = getPressureHint?.() ?? false
        const scheduledMode: ImageRenderMode = underPressure
          ? downgradeModeUnderPressure(baseScheduledMode)
          : baseScheduledMode
        if (underPressure && scheduledMode !== baseScheduledMode) {
          brainLog('psichedel', 'step ridotti per pressione reale rilevata', {
            storyId: story.id,
            frameId: frame.id,
            from: baseScheduledMode,
            to: scheduledMode,
          })
        }
        if (targetMode === 'high-quality' && progressiveLiveGeneration) {
          brainLog(
            'psichedel',
            'alta qualità rinviata: completo prima tutti i fotogrammi della storia',
            {
              storyId: story.id,
              frameId: frame.id,
              phase,
              deadlineAt,
            },
          )
        }
        const prompt = buildPsychedelImagePrompt(story, frame)
        if (blockExplicitImages && containsExplicitImageContent(prompt)) {
          scene = {
            frameId: frame.id,
            description: `${frame.title}: ${frame.description}`,
            svg: RASTER_FALLBACK_SVG,
            renderMode: scheduledMode,
          }
          brainWarn('psichedel', 'generazione raster bloccata dall’emergenza', {
            storyId: story.id,
            frameId: frame.id,
            reason: 'explicit-image-block',
          })
        }
        for (let attempt = 0; attempt < 2 && !scene; attempt++) {
          const seed = (
            baseSeed +
            index * 1_000_003 +
            generationRound * 104_729 +
            attempt * 7_919
          ) >>> 0
          const baseRetryMode: ImageRenderMode =
            scheduledMode === 'high-quality' && !this.highQualityAvailable
              ? 'enhanced'
              : 'standard'
          const mode: ImageRenderMode =
            attempt === 0
              ? scheduledMode
              : underPressure
                ? downgradeModeUnderPressure(baseRetryMode)
                : baseRetryMode
          try {
            brainLog('psichedel', `generazione raster ${index + 1}/${story.frames.length}`, {
              frameId: frame.id,
              title: frame.title,
              attempt: attempt + 1,
              mode,
              seed,
              prompt,
              promptPolicy:
                'testo narrativo AI mantenuto senza riscrittura; nessuna direzione cromatica aggiunta',
            })
            const extraNegativePrompt = childSafetyNegativePrompt(
              story,
              index,
              childSafetyNegativePromptEnabled,
            ) || undefined
            const raster: Awaited<ReturnType<PsychedelImageGenerator['generate']>> =
              await this.runInference(async () => {
                const remainingMs = Number.isFinite(deadlineAt)
                  ? Math.max(5_000, deadlineAt - performance.now())
                  : BRAIN_CONFIG.imageGenerationTimeoutMs
                await this.onImageGenerationState?.(true)
                try {
                  return await this.imageGenerator.generate(
                    prompt,
                    seed,
                    mode,
                    remainingMs,
                    story.denoisingStepsOverride,
                    extraNegativePrompt,
                  )
                } finally {
                  this.onImageGenerationState?.(false)
                }
              })
            const rasterBlob = await this.refineFaces(
              raster,
              prompt,
              seed,
              deadlineAt,
              extraNegativePrompt,
              { storyId: story.id, frameId: frame.id },
            )
            this.onRaster?.({
              storyId: story.id,
              frameId: frame.id,
              frameTitle: frame.title,
              dreamMeaning: prompt,
              attempt: attempt + 1,
              mode,
              model:
                raster.model ??
                BRAIN_CONFIG.imageModelId,
              blob: rasterBlob,
            })
            brainLog('psichedel', `raster pronta ${index + 1}/${story.frames.length}`, {
              model: raster.model,
              mode,
              rasterBytes: raster.blob.size,
              rasterDurationMs: Math.round(raster.durationMs),
            })
            scene = {
              frameId: frame.id,
              description: `${frame.title}: ${frame.description}`,
              svg: RASTER_FALLBACK_SVG,
              raster: rasterBlob,
              renderMode: mode,
            }
            brainLog('psichedel', `fotogramma raster ${index + 1} pronto per Canvas 2D`, {
              rasterBytes: raster.blob.size,
              rasterDurationMs: Math.round(raster.durationMs),
            })
          } catch (error) {
            lastError = error
            brainWarn('psichedel', `fotogramma ${index + 1} tentativo ${attempt + 1} rifiutato`, {
              error,
            })
            // Stessa regola della deadline prima del fotogramma: con meno di
            // due immagini vere si fa il secondo tentativo invece di copiare.
            if (performance.now() >= deadlineAt && realScenes.length >= MIN_REAL_FRAMES_BEFORE_DEADLINE_REUSE) {
              const reusableScene = realScenes[index % realScenes.length]
              if (reusableScene) {
                deadlineCopies.add(frame.id)
                scene = {
                  frameId: frame.id,
                  description: `${frame.title}: ${frame.description}`,
                  svg: reusableScene.svg,
                  raster: reusableScene.raster,
                  renderMode: reusableScene.renderMode,
                }
                brainWarn(
                  'psichedel',
                  'deadline raggiunta durante l’inferenza; completo il fotogramma senza un secondo timeout',
                  {
                    storyId: story.id,
                    frameId: frame.id,
                    generatedFrames: realScenes.length,
                  },
                )
                break
              }
            }
            if (mode === 'high-quality' && isPsychedelMemoryPressureError(error)) {
              this.highQualityAvailable = false
              brainWarn(
                'psichedel',
                'profilo alta qualità disattivato per questa sessione; continuo con un profilo ridotto dello stesso checkpoint Explicit',
                {
                  error,
                  reason:
                    'il profilo a 24 step ha esaurito o non può allocare la memoria; il checkpoint Explicit resta quello standard',
                },
              )
              continue
            }
            if (mode === 'high-quality') {
              brainWarn(
                'psichedel',
                'profilo alta qualità fallito; nuovo tentativo standard senza disattivarlo',
                { error },
              )
              continue
            }
            if (isPsychedelInfrastructureError(error)) {
              throw new PsychedelInfrastructureError(
                error instanceof Error ? error.message : String(error),
                { cause: error },
              )
            }
          }
        }

        if (!scene) {
          throw new Error(
            `Psichedel non ha prodotto una raster valida per il fotogramma ${index + 1}: ${
              lastError instanceof Error ? lastError.message : String(lastError)
            }`,
          )
        }
        scenesByFrame.set(frame.id, scene)
        onSceneReady?.(scene, index)
      }

      const scenes = story.frames.map((frame) => scenesByFrame.get(frame.id))
      if (scenes.some((scene) => !scene)) {
        throw new Error('Psichedel ha perso uno o più fotogrammi raster pronti')
      }
      this.retainedScenes.delete(story.id)
      this.generationRounds.delete(story.id)
      return scenes as PsychedelScene[]
    } catch (error) {
      brainWarn('psichedel', 'pipeline immagini fallita; mantengo i fotogrammi validi', {
        error,
        retainedFrames: [...scenesByFrame.keys()],
      })
      if (error instanceof PsychedelInfrastructureError) {
        await this.imageGenerator.release()
      }
      throw error
    }
  }

  async discard(storyId: string): Promise<void> {
    this.retainedScenes.delete(storyId)
    this.generationRounds.delete(storyId)
  }

  async releaseImageModel(): Promise<void> {
    await this.imageGenerator.release()
  }

  destroy(): void {
    this.imageGenerator.destroy()
  }
}
