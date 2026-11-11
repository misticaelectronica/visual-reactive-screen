import { chunkSd15Prompt, encodeSd15PromptChunks } from './sd15PromptEncoding'
import { AutoTokenizer } from '@huggingface/transformers'
import type { InferenceSession, Tensor } from 'onnxruntime-web'
import type { ImageModelFile, ImageModelManifest } from '@shared/brain/imageModelManifest'
import { BRAIN_CONFIG } from '@shared/brain/brainConfig'
import {
  classifierFreeGuidance,
  createSd15EulerSchedule,
  eulerStep,
} from './sd15Scheduler'
import {
  buildFaceMask,
  buildYuNetInput,
  compositeFace,
  decodeYuNetDetections,
  DEFAULT_FACE_DETAIL_CONFIG,
  img2imgStartIndex,
  matchMeanColor,
  planFaceCrop,
  planFaceDetectionTiles,
  resampleRegion,
  rgbaToVaeInput,
  selectFaces,
  tileBoxToImage,
  vaeOutputToRgba,
  type FaceBox,
  type FaceDetailConfig,
  type RgbaImage,
  type YuNetOutputs,
} from './sd15FaceDetail'
import {
  wrapGpuDeviceWithYield,
  type YieldableGpuDevice,
} from './sd15GpuYield'

export const SD15_MODEL_CACHE = 'psychedel-sd15-onnx-v1'
export const SD15_MIN_DEVICE_MEMORY_GIB = 8
const LATENT_CHANNELS = 4
const VAE_SCALE = 0.18215
// L'UNet SD 1.5 effettua tre downsample. Le dimensioni latenti devono quindi
// essere divisibili per 8, cioè l'immagine di inferenza deve usare multipli
// di 64. Una richiesta 640×360 produceva un latente 80×45 e rompeva i Concat
// dei blocchi di risalita (23 contro 24).
const UNET_IMAGE_MULTIPLE = 64

function macrotaskYield(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, Math.max(0, ms)))
}

type OrtWebGpu = typeof import('onnxruntime-web/webgpu')

export type Sd15BrowserPhase =
  | 'download'
  | 'caricamento'
  | 'generazione'
  | 'completato'
  | 'annullato'
  | 'errore'

export type Sd15BrowserProgress = {
  phase: Sd15BrowserPhase
  message: string
  pct?: number
  component?: string
  source?: 'rete' | 'cache locale' | 'file locale'
}

export type Sd15GenerateOptions = {
  prompt: string
  seed: number
  width?: number
  height?: number
  inferenceWidth?: number
  inferenceHeight?: number
  steps?: number
  guidanceMode?: Sd15GuidanceMode
  /** Ramo non condizionato della guidance; ignorato a ramo singolo. */
  negativePrompt?: string
  guidanceScale?: number
  /**
   * Conta i volti da rifinire (PIANO-063). La passata vera è una richiesta
   * separata (`refineFacesInImage`), regolata dallo scheduler termico.
   */
  faceDetail?: boolean
  signal?: AbortSignal
  onProgress?: (progress: Sd15BrowserProgress) => void
}

export type Sd15GuidanceMode = 'cfg-batch' | 'single-conditional'

type LoadedSessions = {
  textEncoder: InferenceSession
  unet: InferenceSession
  vaeDecoder: InferenceSession
}

/** Caricate al primo volto da rifinire, non all'avvio. */
type FaceSessions = {
  vaeEncoder: InferenceSession
  detector: InferenceSession
}

type Sd15Schedule = ReturnType<typeof createSd15EulerSchedule>

type DenoiseJob = {
  latents: Float32Array
  schedule: Sd15Schedule
  embeddings: Tensor
  batchSize: number
  guidanceMode: Sd15GuidanceMode
  guidanceScale: number
  latentWidth: number
  latentHeight: number
  signal?: AbortSignal
  onStep?: (stepIndex: number) => void
}

type FaceRefineJob = Pick<
  DenoiseJob,
  'embeddings' | 'batchSize' | 'guidanceMode' | 'guidanceScale' | 'signal'
> & {
  seed: number
  onProgress?: (progress: Sd15BrowserProgress) => void
}

export function createClassifierFreePromptBatch(prompt: string): ['', string] {
  return ['', prompt]
}

export function createSd15PromptBatch(
  prompt: string,
  mode: Sd15GuidanceMode,
): string[] {
  return mode === 'single-conditional'
    ? [prompt]
    : createClassifierFreePromptBatch(prompt)
}

export function resolveSd15ImageShape(
  width: number,
  height: number,
  inferenceWidthLimit = width,
  inferenceHeightLimit = height,
): {
  width: number
  height: number
  inferenceWidth: number
  inferenceHeight: number
  latentWidth: number
  latentHeight: number
} {
  const roundedWidth = Math.round(width)
  const roundedHeight = Math.round(height)
  if (
    roundedWidth < 256 ||
    roundedHeight < 256 ||
    roundedWidth % 8 !== 0 ||
    roundedHeight % 8 !== 0
  ) {
    throw new Error(
      `Dimensioni immagine non valide: ${roundedWidth}×${roundedHeight}; servono multipli di 8 da almeno 256 px`,
    )
  }
  const targetRatio = roundedWidth / roundedHeight
  const maximumInferenceWidth = Math.max(
    256,
    Math.floor(
      Math.min(roundedWidth, inferenceWidthLimit) / UNET_IMAGE_MULTIPLE,
    ) * UNET_IMAGE_MULTIPLE,
  )
  const maximumInferenceHeight = Math.max(
    256,
    Math.floor(
      Math.min(roundedHeight, inferenceHeightLimit) / UNET_IMAGE_MULTIPLE,
    ) * UNET_IMAGE_MULTIPLE,
  )
  let inferenceWidth = 256
  let inferenceHeight = 256
  let bestRatioDistance = Number.POSITIVE_INFINITY
  let bestArea = 0
  for (
    let candidateWidth = 256;
    candidateWidth <= maximumInferenceWidth;
    candidateWidth += UNET_IMAGE_MULTIPLE
  ) {
    for (
      let candidateHeight = 256;
      candidateHeight <= maximumInferenceHeight;
      candidateHeight += UNET_IMAGE_MULTIPLE
    ) {
      const ratioDistance = Math.abs(
        Math.log((candidateWidth / candidateHeight) / targetRatio),
      )
      const area = candidateWidth * candidateHeight
      if (
        ratioDistance < bestRatioDistance - 1e-9 ||
        (Math.abs(ratioDistance - bestRatioDistance) <= 1e-9 && area > bestArea)
      ) {
        inferenceWidth = candidateWidth
        inferenceHeight = candidateHeight
        bestRatioDistance = ratioDistance
        bestArea = area
      }
    }
  }
  return {
    width: roundedWidth,
    height: roundedHeight,
    inferenceWidth,
    inferenceHeight,
    latentWidth: inferenceWidth / 8,
    latentHeight: inferenceHeight / 8,
  }
}

function joinUrl(baseUrl: string, path: string): string {
  return `${baseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
}

function seededNormal(size: number, seed: number, scale: number): Float32Array {
  let state = seed >>> 0
  const random = () => {
    state += 0x6d2b79f5
    let value = state
    value = Math.imul(value ^ (value >>> 15), value | 1)
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296
  }
  const data = new Float32Array(size)
  for (let index = 0; index < size; index += 2) {
    const first = Math.max(Number.EPSILON, random())
    const second = random()
    const radius = Math.sqrt(-2 * Math.log(first)) * scale
    data[index] = radius * Math.cos(2 * Math.PI * second)
    if (index + 1 < size) data[index + 1] = radius * Math.sin(2 * Math.PI * second)
  }
  return data
}

export function ensureSd15NotAborted(signal?: AbortSignal): void {
  if (signal?.aborted) throw new DOMException('Generazione annullata', 'AbortError')
}

export function assertSd15BrowserCompatibility(
  browser: { gpu?: unknown; deviceMemory?: number },
): void {
  if (!browser.gpu) {
    throw new Error('WebGPU non è disponibile in questo browser')
  }
  if (
    typeof browser.deviceMemory === 'number'
    && browser.deviceMemory < SD15_MIN_DEVICE_MEMORY_GIB
  ) {
    throw new Error(
      `Memoria insufficiente: servono almeno ${SD15_MIN_DEVICE_MEMORY_GIB} GB per il profilo Qualità`,
    )
  }
}

const float32Scratch = new Float32Array(1)
const uint32Scratch = new Uint32Array(float32Scratch.buffer)

function float32ToFloat16Bits(value: number): number {
  float32Scratch[0] = value
  const bits = uint32Scratch[0]
  const sign = (bits >>> 16) & 0x8000
  let exponent = ((bits >>> 23) & 0xff) - 127 + 15
  let mantissa = bits & 0x7fffff
  if (exponent <= 0) {
    if (exponent < -10) return sign
    mantissa = (mantissa | 0x800000) >>> (1 - exponent)
    return sign | ((mantissa + 0x1000) >>> 13)
  }
  if (exponent >= 31) return sign | (mantissa ? 0x7e00 : 0x7c00)
  mantissa += 0x1000
  if (mantissa & 0x800000) {
    mantissa = 0
    exponent += 1
    if (exponent >= 31) return sign | 0x7c00
  }
  return sign | (exponent << 10) | (mantissa >>> 13)
}

function toFloat16Data(source: Float32Array): Uint16Array {
  return Uint16Array.from(source, float32ToFloat16Bits)
}

function float16BitsToFloat32(bits: number): number {
  const sign = bits & 0x8000 ? -1 : 1
  const exponent = (bits >>> 10) & 0x1f
  const mantissa = bits & 0x03ff
  if (exponent === 0) return sign * 2 ** -14 * (mantissa / 1_024)
  if (exponent === 0x1f) return mantissa ? Number.NaN : sign * Number.POSITIVE_INFINITY
  return sign * 2 ** (exponent - 15) * (1 + mantissa / 1_024)
}

export async function fetchSd15ModelFile(
  url: string,
  onProgress?: (loaded: number, total?: number) => void,
  environment: {
    fetch: typeof fetch
    caches?: CacheStorage
  } = {
    // In Chromium `window.fetch` deve essere invocato con il proprio contesto.
    // Conservare il riferimento nudo (`fetch`) provoca "Illegal invocation"
    // quando il renderer viene caricato da dist tramite file://.
    fetch: (...args) => globalThis.fetch(...args),
    caches: typeof caches === 'undefined' ? undefined : caches,
  },
): Promise<{ data: ArrayBuffer; source: 'rete' | 'cache locale' | 'file locale' }> {
  const request = new Request(url)
  const isLocalModel = new URL(request.url).protocol === 'brain-model:'
  // Cache Storage accetta in modo portabile solo richieste HTTP(S). Gli
  // artefatti brain-model:// sono già file persistenti su disco: ricopiarli
  // nella cache raddoppierebbe inutilmente circa 2 GB.
  if (environment.caches && !isLocalModel) {
    const cache = await environment.caches.open(SD15_MODEL_CACHE)
    const cached = await cache.match(request)
    if (cached) {
      const data = await cached.arrayBuffer()
      onProgress?.(data.byteLength, data.byteLength)
      return { data, source: 'cache locale' }
    }
    const response = await environment.fetch(request)
    if (!response.ok) throw new Error(`Download modello fallito: HTTP ${response.status}`)
    const total = Number(response.headers.get('content-length') ?? '') || undefined
    if (!response.body) {
      const data = await response.arrayBuffer()
      await cache.put(request, new Response(data, { headers: response.headers }))
      onProgress?.(data.byteLength, data.byteLength)
      return { data, source: 'rete' }
    }
    const reader = response.body.getReader()
    const chunks: Uint8Array[] = []
    let loaded = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      if (!value) continue
      chunks.push(value)
      loaded += value.byteLength
      onProgress?.(loaded, total)
    }
    const merged = new Uint8Array(loaded)
    let offset = 0
    for (const chunk of chunks) {
      merged.set(chunk, offset)
      offset += chunk.byteLength
    }
    await cache.put(request, new Response(merged, { headers: response.headers }))
    return { data: merged.buffer, source: 'rete' }
  }
  const response = await environment.fetch(request)
  if (!response.ok) throw new Error(`Download modello fallito: HTTP ${response.status}`)
  const data = await response.arrayBuffer()
  onProgress?.(data.byteLength, data.byteLength)
  return { data, source: isLocalModel ? 'file locale' : 'rete' }
}

function floatData(tensor: Tensor): Float32Array {
  if (tensor.data instanceof Float32Array) return tensor.data
  if (tensor.type === 'float16' && ArrayBuffer.isView(tensor.data)) {
    const view = tensor.data as unknown as ArrayBufferView
    const bits = new Uint16Array(
      view.buffer,
      view.byteOffset,
      Math.floor(view.byteLength / Uint16Array.BYTES_PER_ELEMENT),
    )
    return Float32Array.from(bits, float16BitsToFloat32)
  }
  throw new Error(`Output ONNX inatteso: ${tensor.type}`)
}

function disposeOutputTensors(
  outputs: Record<string, Tensor>,
  retained?: Tensor,
): void {
  const disposed = new Set<Tensor>()
  for (const tensor of Object.values(outputs)) {
    if (tensor === retained || disposed.has(tensor)) continue
    disposed.add(tensor)
    tensor.dispose()
  }
}

function coverCrop(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
): { sx: number; sy: number; sw: number; sh: number } {
  const sourceRatio = sourceWidth / sourceHeight
  const targetRatio = targetWidth / targetHeight
  if (sourceRatio > targetRatio) {
    const sw = sourceHeight * targetRatio
    return { sx: (sourceWidth - sw) / 2, sy: 0, sw, sh: sourceHeight }
  }
  const sh = sourceWidth / targetRatio
  return { sx: 0, sy: (sourceHeight - sh) / 2, sw: sourceWidth, sh }
}

type Canvas2d = {
  canvas: OffscreenCanvas | HTMLCanvasElement
  context: OffscreenCanvasRenderingContext2D | CanvasRenderingContext2D
}

function createCanvas2d(width: number, height: number): Canvas2d {
  if (typeof OffscreenCanvas !== 'undefined') {
    const canvas = new OffscreenCanvas(width, height)
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Canvas 2D non disponibile')
    return { canvas, context }
  }
  if (typeof document === 'undefined') {
    throw new Error('OffscreenCanvas non disponibile nel worker immagini')
  }
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas 2D non disponibile')
  return { canvas, context }
}

/** Pixel del VAE alla geometria d'uscita (ritaglio «cover» e scala). */
function vaePixelsToImage(
  source: Float32Array,
  width: number,
  height: number,
  targetWidth: number,
  targetHeight: number,
): RgbaImage {
  const pixels = vaeOutputToRgba(source, width, height)
  const crop = coverCrop(width, height, targetWidth, targetHeight)
  const sourceCanvas = createCanvas2d(width, height)
  sourceCanvas.context.putImageData(new ImageData(new Uint8ClampedArray(pixels.data), width, height), 0, 0)
  const output = createCanvas2d(targetWidth, targetHeight)
  output.context.drawImage(
    sourceCanvas.canvas,
    crop.sx,
    crop.sy,
    crop.sw,
    crop.sh,
    0,
    0,
    targetWidth,
    targetHeight,
  )
  const imageData = output.context.getImageData(0, 0, targetWidth, targetHeight)
  return { width: targetWidth, height: targetHeight, data: imageData.data }
}

async function blobToImage(blob: Blob): Promise<RgbaImage> {
  const bitmap = await createImageBitmap(blob)
  try {
    const { context } = createCanvas2d(bitmap.width, bitmap.height)
    context.drawImage(bitmap, 0, 0)
    const imageData = context.getImageData(0, 0, bitmap.width, bitmap.height)
    return { width: bitmap.width, height: bitmap.height, data: imageData.data }
  } finally {
    bitmap.close()
  }
}

async function rgbaToPngBlob(image: RgbaImage): Promise<Blob> {
  const { canvas, context } = createCanvas2d(image.width, image.height)
  context.putImageData(new ImageData(new Uint8ClampedArray(image.data), image.width, image.height), 0, 0)
  if ('convertToBlob' in canvas) return canvas.convertToBlob({ type: 'image/png' })
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => blob ? resolve(blob) : reject(new Error('Codifica PNG fallita')),
      'image/png',
    )
  })
}

export class Sd15OnnxWebGpuRuntime {
  private ort: OrtWebGpu | null = null
  private sessions: LoadedSessions | null = null
  private tokenizer: Awaited<ReturnType<typeof AutoTokenizer.from_pretrained>> | null = null
  private loadPromise: Promise<void> | null = null
  private webGpuSessionOptions: InferenceSession.SessionOptions | null = null
  private faceSessions: FaceSessions | null = null
  private faceLoadPromise: Promise<void> | null = null

  constructor(
    readonly manifest: ImageModelManifest,
    readonly artifactBaseUrl: string,
    readonly wasmBaseUrl?: string,
  ) {}

  async load(onProgress?: (progress: Sd15BrowserProgress) => void): Promise<void> {
    if (this.sessions) return
    if (this.loadPromise) return this.loadPromise
    this.loadPromise = this.loadInternal(onProgress).catch((error) => {
      this.loadPromise = null
      onProgress?.({
        phase: 'errore',
        message: error instanceof Error ? error.message : String(error),
      })
      throw error
    })
    return this.loadPromise
  }

  private async loadInternal(
    onProgress?: (progress: Sd15BrowserProgress) => void,
  ): Promise<void> {
    const browser = navigator as Navigator & {
      gpu?: { requestAdapter(): Promise<unknown> }
      deviceMemory?: number
    }
    assertSd15BrowserCompatibility(browser)
    const gpu = browser.gpu!
    const adapter = await gpu.requestAdapter()
    if (!adapter) throw new Error('Nessun adattatore WebGPU disponibile')
    this.ort = await import('onnxruntime-web/webgpu')
    if (BRAIN_CONFIG.gpuYieldBetweenSubmits) {
      const yieldAdapter = await gpu.requestAdapter() as {
        requestDevice(): Promise<YieldableGpuDevice>
      } | null
      if (yieldAdapter) {
        const nativeDevice = await yieldAdapter.requestDevice()
        this.ort.env.webgpu.device = wrapGpuDeviceWithYield(
          nativeDevice,
          BRAIN_CONFIG.gpuYieldMs,
        )
      }
    }
    const runtimeBase = new URL('.', globalThis.location.href)
    runtimeBase.pathname = `${runtimeBase.pathname.replace(/\/+$/, '')}/ort-wasm/`
    this.ort.env.wasm.wasmPaths = this.wasmBaseUrl ?? runtimeBase.href
    const sessionOptions: InferenceSession.SessionOptions = {
      executionProviders: ['webgpu'],
      enableMemPattern: false,
      enableCpuMemArena: false,
      graphOptimizationLevel: 'all',
      extra: {
        session: {
          disable_prepacking: '1',
          use_device_allocator_for_initializers: '1',
          use_ort_model_bytes_directly: '1',
          use_ort_model_bytes_for_initializers: '1',
        },
      },
    }
    this.webGpuSessionOptions = sessionOptions
    const loadSession = (component: 'text_encoder' | 'unet' | 'vae_decoder') =>
      this.createComponentSession(component, sessionOptions, onProgress)

    const textEncoder = await loadSession('text_encoder')
    const unet = await loadSession('unet')
    const vaeDecoder = await loadSession('vae_decoder')
    this.tokenizer = await AutoTokenizer.from_pretrained(
      this.manifest.tokenizerRepository,
    )
    this.tokenizer.pad_token_id = 49_407
    this.sessions = { textEncoder, unet, vaeDecoder }
    onProgress?.({
      phase: 'caricamento',
      message: `${this.manifest.name} pronto`,
      pct: 100,
    })
  }

  private async createComponentSession(
    component: ImageModelFile['component'],
    sessionOptions: InferenceSession.SessionOptions,
    onProgress?: (progress: Sd15BrowserProgress) => void,
  ): Promise<InferenceSession> {
    const file = this.manifest.files.find((candidate) => candidate.component === component)
    if (!file) throw new Error(`Manifest privo del componente ${component}`)
    const url = file.url ?? joinUrl(this.artifactBaseUrl, file.path)
    const downloaded = await fetchSd15ModelFile(url, (loaded, total) => {
      onProgress?.({
        phase: 'download',
        message: `${component}: ${Math.round(loaded / 1_048_576)} MB`,
        pct: total ? Math.round((loaded / total) * 100) : undefined,
        component,
      })
    })
    onProgress?.({
      phase: 'caricamento',
      message: `Creazione sessione ${component}`,
      component,
      source: downloaded.source,
    })
    return this.ort!.InferenceSession.create(downloaded.data, sessionOptions)
  }

  private loadFaceSessions(onProgress?: (progress: Sd15BrowserProgress) => void): Promise<void> {
    if (this.faceSessions) return Promise.resolve()
    this.faceLoadPromise ??= (async () => {
      const vaeEncoder = await this.createComponentSession(
        'vae_encoder',
        this.webGpuSessionOptions!,
        onProgress,
      )
      // YuNet è minuscolo: su WASM non occupa la GPU dell'UNet.
      const detector = await this.createComponentSession(
        'face_detector',
        { executionProviders: ['wasm'], graphOptimizationLevel: 'all' },
        onProgress,
      )
      this.faceSessions = { vaeEncoder, detector }
    })().catch((error) => {
      this.faceLoadPromise = null
      throw error
    })
    return this.faceLoadPromise
  }

  async generate(options: Sd15GenerateOptions): Promise<Blob> {
    return (await this.generateWithFaceCount(options)).blob
  }

  private async encodePrompt(
    prompt: string,
    negativePromptText: string | undefined,
    batchSize: number,
    signal?: AbortSignal,
    onProgress?: (progress: Sd15BrowserProgress) => void,
  ): Promise<Tensor> {
    const tokenizer = this.tokenizer!
    const tokenize = (text: string): number[] => {
      const encoded = tokenizer(text, {
        padding: false,
        truncation: false,
        add_special_tokens: false,
        return_tensor: false,
      }) as { input_ids?: unknown }
      const rawIds = encoded.input_ids
      const ids = Array.isArray(rawIds) && Array.isArray(rawIds[0]) ? rawIds[0] : rawIds
      if (!Array.isArray(ids) || !ids.every((value) => typeof value === 'number')) {
        throw new Error('Il tokenizer CLIP non ha restituito sequenze valide')
      }
      return ids as number[]
    }
    const ids = tokenize(prompt)
    const chunks = chunkSd15Prompt(ids)
    const negativePrompt = batchSize === 2 ? negativePromptText?.trim() ?? '' : ''
    const negativeIds = negativePrompt ? tokenize(negativePrompt) : []
    const negativeChunks = negativeIds.length > 0 ? chunkSd15Prompt(negativeIds) : []
    const encodingStart = performance.now()
    const embeddings = await encodeSd15PromptChunks(
      this.ort!, this.sessions!.textEncoder, chunks, batchSize === 2, signal, negativeChunks,
    )
    onProgress?.({
      phase: 'generazione',
      message: `Contesto CLIP completo: ${ids.length} token, ${chunks.length} blocchi, negative ${negativeIds.length} token, ${Math.round(performance.now() - encodingStart)} ms; nessun taglio`,
    })
    return embeddings
  }

  async generateWithFaceCount(
    options: Sd15GenerateOptions,
  ): Promise<{ blob: Blob; faceCount: number }> {
    const { prompt, seed, signal, onProgress } = options
    if (!prompt.trim()) throw new Error('Il prompt è vuoto')
    await this.load(onProgress)
    ensureSd15NotAborted(signal)

    const guidanceMode = options.guidanceMode ?? BRAIN_CONFIG.imageGuidanceMode
    const batchSize = guidanceMode === 'cfg-batch' ? 2 : 1
    const embeddings = await this.encodePrompt(
      prompt, options.negativePrompt, batchSize, signal, onProgress,
    )
    const guidanceScale = options.guidanceScale ?? this.manifest.guidanceScale

    try {
      const steps = Math.max(4, Math.min(
        this.manifest.qualitySteps,
        Math.round(options.steps ?? this.manifest.qualitySteps),
      ))
      const shape = resolveSd15ImageShape(
        options.width ?? this.manifest.defaultWidth,
        options.height ?? this.manifest.defaultHeight,
        options.inferenceWidth,
        options.inferenceHeight,
      )
      const {
        width,
        height,
        inferenceWidth,
        inferenceHeight,
        latentWidth,
        latentHeight,
      } = shape
      if (inferenceWidth !== width || inferenceHeight !== height) {
        onProgress?.({
          phase: 'generazione',
          message:
            `Geometria UNet ${inferenceWidth}×${inferenceHeight}; uscita ritagliata a ${width}×${height}`,
          component: 'unet-shape',
          pct: 0,
        })
      }
      const schedule = createSd15EulerSchedule(steps)
      const latentCount = LATENT_CHANNELS * latentWidth * latentHeight
      const startedAt = performance.now()

      onProgress?.({
        phase: 'generazione',
        message: guidanceMode === 'single-conditional'
          ? 'UNet batch 1: ramo condizionale singolo'
          : `UNet batch 2: classifier-free guidance ${guidanceScale}`,
        component: 'unet-guidance-mode',
        pct: 0,
      })

      const latents = await this.denoise({
        latents: seededNormal(latentCount, seed, schedule[0].sigma),
        schedule,
        embeddings,
        batchSize,
        guidanceMode,
        guidanceScale,
        latentWidth,
        latentHeight,
        signal,
        onStep: (stepIndex) => onProgress?.({
          phase: 'generazione',
          message: `Denoising ${stepIndex + 1}/${schedule.length}`,
          pct: Math.round(((stepIndex + 1) / schedule.length) * 90),
        }),
      })
      ensureSd15NotAborted(signal)
      const decoded = await this.decodeLatents(latents, latentWidth, latentHeight)
      const image = vaePixelsToImage(decoded.data, decoded.width, decoded.height, width, height)
      const blob = await rgbaToPngBlob(image)
      onProgress?.({
        phase: 'completato',
        message: `Immagine completata in ${Math.round(performance.now() - startedAt)} ms`,
        pct: 100,
      })
      const faceCount = options.faceDetail ? await this.countFaces(image, onProgress) : 0
      return { blob, faceCount }
    } finally {
      embeddings.dispose()
    }
  }

  private async denoise(job: DenoiseJob): Promise<Float32Array> {
    const ort = this.ort!
    const sessions = this.sessions!
    const latentCount = LATENT_CHANNELS * job.latentWidth * job.latentHeight
    const scaled = new Float32Array(latentCount * job.batchSize)
    let latents = job.latents
    for (let stepIndex = 0; stepIndex < job.schedule.length; stepIndex += 1) {
      ensureSd15NotAborted(job.signal)
      const step = job.schedule[stepIndex]
      const divisor = Math.sqrt(step.sigma ** 2 + 1)
      for (let index = 0; index < latentCount; index += 1) {
        const value = latents[index] / divisor
        for (let batchIndex = 0; batchIndex < job.batchSize; batchIndex += 1) {
          scaled[batchIndex * latentCount + index] = value
        }
      }
      const sampleTensor = new ort.Tensor(
        'float16',
        toFloat16Data(scaled),
        [job.batchSize, LATENT_CHANNELS, job.latentHeight, job.latentWidth],
      )
      const timestepTensor = new ort.Tensor(
        'float16',
        toFloat16Data(new Float32Array([step.timestep])),
        [],
      )
      let output: Record<string, Tensor> | null = null
      try {
        output = await sessions.unet.run({
          sample: sampleTensor,
          timestep: timestepTensor,
          encoder_hidden_states: job.embeddings,
        })
        const prediction = output.out_sample ?? Object.values(output)[0]
        if (!prediction) throw new Error('UNet non ha prodotto la predizione')
        const predictionData = floatData(prediction)
        const guided = job.guidanceMode === 'single-conditional'
          ? predictionData
          : classifierFreeGuidance(predictionData, job.guidanceScale)
        latents = eulerStep(latents, guided, step.sigma, step.nextSigma)
      } finally {
        sampleTensor.dispose()
        timestepTensor.dispose()
        if (output) disposeOutputTensors(output)
      }
      job.onStep?.(stepIndex)
      if (BRAIN_CONFIG.gpuYieldBetweenSubmits) {
        await macrotaskYield(BRAIN_CONFIG.gpuYieldMs)
      }
    }
    return latents
  }

  private async decodeLatents(
    latents: Float32Array,
    latentWidth: number,
    latentHeight: number,
  ): Promise<{ data: Float32Array; width: number; height: number }> {
    const ort = this.ort!
    const latentTensor = new ort.Tensor(
      'float32',
      Float32Array.from(latents, (value) => value / VAE_SCALE),
      [1, LATENT_CHANNELS, latentHeight, latentWidth],
    )
    let vaeOutput: Record<string, Tensor> | null = null
    try {
      vaeOutput = await this.sessions!.vaeDecoder.run({ latent_sample: latentTensor })
      const image = vaeOutput.sample ?? Object.values(vaeOutput)[0]
      if (!image) throw new Error('VAE decoder non ha prodotto l’immagine')
      const [, channels, height, width] = image.dims.map(Number)
      if (channels !== 3 || !height || !width) {
        throw new Error(`Output VAE inatteso: ${image.dims.join('×')}`)
      }
      return { data: new Float32Array(floatData(image)), width, height }
    } finally {
      latentTensor.dispose()
      if (vaeOutput) disposeOutputTensors(vaeOutput)
    }
  }

  /**
   * Seconda passata sui volti (PIANO-063). Un errore della passata non perde
   * l'immagine: torna l'originale e il motivo finisce nel log.
   */
  /** Solo rilevamento (WASM, frazioni di secondo): nessuna inferenza GPU. */
  private async countFaces(
    image: RgbaImage,
    onProgress?: (progress: Sd15BrowserProgress) => void,
  ): Promise<number> {
    try {
      await this.loadFaceSessions(onProgress)
      const detectStart = performance.now()
      const faces = await this.detectFaces(image, DEFAULT_FACE_DETAIL_CONFIG)
      onProgress?.({
        phase: 'completato',
        component: 'face-count',
        message: faces.length > 0
          ? `Volti da rifinire: ${faces.length}; passata affidata allo scheduler; rilevamento ${Math.round(performance.now() - detectStart)} ms`
          : `Nessun volto da rifinire; rilevamento ${Math.round(performance.now() - detectStart)} ms`,
      })
      return faces.length
    } catch (error) {
      onProgress?.({
        phase: 'completato',
        component: 'face-detail-error',
        message: `Rilevamento volti saltato: ${error instanceof Error ? error.message : String(error)}`,
      })
      return 0
    }
  }

  /**
   * Seconda inferenza della passata sui volti: riceve l'immagine già
   * generata e la restituisce con i volti rifiniti (o invariata).
   */
  async refineFacesInImage(options: {
    blob: Blob
    prompt: string
    negativePrompt?: string
    seed: number
    guidanceScale?: number
    signal?: AbortSignal
    onProgress?: (progress: Sd15BrowserProgress) => void
  }): Promise<{ blob: Blob; refinedFaces: number }> {
    const { signal, onProgress } = options
    await this.load(onProgress)
    ensureSd15NotAborted(signal)
    const image = await blobToImage(options.blob)
    const embeddings = await this.encodePrompt(
      options.prompt, options.negativePrompt, 2, signal, onProgress,
    )
    try {
      const result = await this.refineFaces(image, {
        embeddings,
        batchSize: 2,
        guidanceMode: 'cfg-batch',
        guidanceScale: options.guidanceScale ?? this.manifest.guidanceScale,
        seed: options.seed,
        signal,
        onProgress,
      })
      if (result.refinedFaces === 0) return { blob: options.blob, refinedFaces: 0 }
      return { blob: await rgbaToPngBlob(result.image), refinedFaces: result.refinedFaces }
    } finally {
      embeddings.dispose()
    }
  }

  private async refineFaces(
    image: RgbaImage,
    job: FaceRefineJob,
  ): Promise<{ image: RgbaImage; refinedFaces: number }> {
    const config = DEFAULT_FACE_DETAIL_CONFIG
    const { signal, onProgress } = job
    try {
      await this.loadFaceSessions(onProgress)
      ensureSd15NotAborted(signal)
      const detectStart = performance.now()
      const faces = await this.detectFaces(image, config)
      const detectMs = Math.round(performance.now() - detectStart)
      onProgress?.({
        phase: 'generazione',
        component: 'face-detect',
        message: faces.length > 0
          ? `Volti da rifinire: ${faces.map((face) =>
            `${Math.round(face.width)}×${Math.round(face.height)} (${face.score.toFixed(2)})`).join(', ')}; rilevamento ${detectMs} ms`
          : `Nessun volto da rifinire; rilevamento ${detectMs} ms`,
      })
      let current = image
      let refinedFaces = 0
      for (const [index, face] of faces.entries()) {
        ensureSd15NotAborted(signal)
        const faceStart = performance.now()
        current = await this.refineFace(current, face, index, job, config)
        refinedFaces += 1
        onProgress?.({
          phase: 'generazione',
          component: `face-refine-${index + 1}`,
          message: `Volto ${index + 1}/${faces.length} rifinito in ${Math.round(performance.now() - faceStart)} ms`,
        })
      }
      return { image: current, refinedFaces }
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') throw error
      onProgress?.({
        phase: 'generazione',
        component: 'face-detail-error',
        message: `Passata sui volti saltata: ${error instanceof Error ? error.message : String(error)}`,
      })
      return { image, refinedFaces: 0 }
    }
  }

  private async detectFaces(image: RgbaImage, config: FaceDetailConfig): Promise<FaceBox[]> {
    const ort = this.ort!
    const detector = this.faceSessions!.detector
    const input = config.detectorInputSize
    const boxes: FaceBox[] = []
    for (const tile of planFaceDetectionTiles(image.width, image.height, config)) {
      const tensor = new ort.Tensor(
        'float32',
        buildYuNetInput(image, tile, input),
        [1, 3, input, input],
      )
      let outputs: Record<string, Tensor> | null = null
      try {
        outputs = await detector.run({ [detector.inputNames[0]]: tensor })
        const decoded = decodeYuNetDetections(
          outputs as unknown as YuNetOutputs,
          input,
          config.scoreThreshold,
        )
        for (const box of decoded) boxes.push(tileBoxToImage(box, tile))
      } finally {
        tensor.dispose()
        if (outputs) disposeOutputTensors(outputs)
      }
    }
    return selectFaces(boxes, image.width, image.height, config)
  }

  private async refineFace(
    image: RgbaImage,
    face: FaceBox,
    index: number,
    job: FaceRefineJob,
    config: FaceDetailConfig,
  ): Promise<RgbaImage> {
    const ort = this.ort!
    const crop = planFaceCrop(face, image.width, image.height, config.contextScale)
    const region = { x: crop.x, y: crop.y, width: crop.size, height: crop.size }
    const size = config.refineSize
    const latentSide = size / 8
    const original = resampleRegion(image, region, crop.size, crop.size)
    const sample = new ort.Tensor(
      'float32',
      rgbaToVaeInput(resampleRegion(image, region, size, size)),
      [1, 3, size, size],
    )
    let encoded: Record<string, Tensor> | null = null
    let initial: Float32Array
    try {
      encoded = await this.faceSessions!.vaeEncoder.run({ sample })
      const latent = encoded.latent_sample ?? Object.values(encoded)[0]
      if (!latent) throw new Error('VAE encoder non ha prodotto il latente')
      initial = Float32Array.from(floatData(latent), (value) => value * VAE_SCALE)
    } finally {
      sample.dispose()
      if (encoded) disposeOutputTensors(encoded)
    }
    const schedule = createSd15EulerSchedule(config.refineTotalSteps)
      .slice(img2imgStartIndex(config.refineTotalSteps, config.refineStrength))
    const latents = seededNormal(
      initial.length,
      (job.seed + 7_919 * (index + 1)) >>> 0,
      schedule[0].sigma,
    )
    for (let position = 0; position < latents.length; position += 1) {
      latents[position] += initial[position]
    }
    const refinedLatents = await this.denoise({
      latents,
      schedule,
      embeddings: job.embeddings,
      batchSize: job.batchSize,
      guidanceMode: job.guidanceMode,
      guidanceScale: job.guidanceScale,
      latentWidth: latentSide,
      latentHeight: latentSide,
      signal: job.signal,
    })
    const decoded = await this.decodeLatents(refinedLatents, latentSide, latentSide)
    const refined = vaeOutputToRgba(decoded.data, decoded.width, decoded.height)
    const fitted = resampleRegion(
      refined,
      { x: 0, y: 0, width: refined.width, height: refined.height },
      crop.size,
      crop.size,
    )
    return compositeFace(
      image,
      crop,
      matchMeanColor(fitted, original),
      buildFaceMask(crop, face, config),
    )
  }

  async release(): Promise<void> {
    const sessions = this.sessions
    const faceSessions = this.faceSessions
    this.sessions = null
    this.faceSessions = null
    this.faceLoadPromise = null
    this.webGpuSessionOptions = null
    this.loadPromise = null
    this.tokenizer = null
    this.ort = null
    await Promise.all([
      sessions?.textEncoder.release(),
      sessions?.unet.release(),
      sessions?.vaeDecoder.release(),
      faceSessions?.vaeEncoder.release(),
      faceSessions?.detector.release(),
    ])
  }
}
