import type { Sd15BrowserProgress, Sd15GuidanceMode } from './sd15OnnxWebGpu'

export type BrainImageGenerateRequest = {
  id: string
  type: 'generate'
  prompt: string
  seed: number
  mode: 'standard' | 'interlude' | 'high-quality' | 'enhanced'
  timeoutMs: number
  artifactBaseUrl: string
  wasmBaseUrl: string
  width: number
  height: number
  inferenceWidth: number
  inferenceHeight: number
  steps: number
  guidanceMode: Sd15GuidanceMode
  negativePrompt: string
  /**
   * Conta i volti da rifinire (PIANO-063); la passata vera è una
   * `BrainImageRefineFacesRequest` separata, regolata dallo scheduler termico.
   */
  faceDetail: boolean
}

/** Seconda inferenza della passata sui volti (PIANO-063). */
export type BrainImageRefineFacesRequest = {
  id: string
  type: 'refine-faces'
  blob: Blob
  prompt: string
  seed: number
  timeoutMs: number
  artifactBaseUrl: string
  wasmBaseUrl: string
  negativePrompt: string
}

export type BrainImageReleaseRequest = {
  id: string
  type: 'release'
}

export type BrainImageWorkerRequest =
  | BrainImageGenerateRequest
  | BrainImageRefineFacesRequest
  | BrainImageReleaseRequest

export type BrainImageWorkerResponse =
  | { id: string; type: 'progress'; progress: Sd15BrowserProgress }
  | {
      id: string
      type: 'generated'
      blob: Blob
      durationMs: number
      model: string
      /** `generate`: volti da rifinire; `refine-faces`: volti rifiniti. */
      faceCount?: number
    }
  | { id: string; type: 'released' }
  | { id: string; type: 'error'; error: string }
