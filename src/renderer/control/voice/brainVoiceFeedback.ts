// BRAIN VOICE — anti-larsen (disposizione del Capo Supremo 2026-11-30:
// «non deve fischiare»).
//
// Un fischio di larsen è una sola frequenza stretta, molto sopra il resto
// dello spettro, che resta ferma. La voce non lo è: le vocali hanno più
// armoniche e l'intonazione si muove. Quando un picco stretto resta sullo
// stesso bin abbastanza a lungo, il motore ci mette un notch stretto.

export const FEEDBACK_MIN_HZ = 150
export const FEEDBACK_MAX_HZ = 10_000
/** Picco minimo assoluto, dBFS: sotto, niente fischio da tagliare. */
export const FEEDBACK_MIN_PEAK_DB = -50
/** Quanto il picco deve stare sopra la media dello spettro, dB. */
export const FEEDBACK_PROMINENCE_DB = 30
/** Durata del picco fermo prima di tagliarlo, ms. */
export const FEEDBACK_CONFIRM_MS = 250

export type FeedbackDetectorState = {
  bin: number | null
  sustainedMs: number
}

export function createFeedbackDetectorState(): FeedbackDetectorState {
  return { bin: null, sustainedMs: 0 }
}

/** Bin del picco stretto dominante nello spettro (dB), oppure `null`. */
export function findFeedbackCandidate(
  spectrumDb: ArrayLike<number>,
  sampleRate: number,
  fftSize: number,
): number | null {
  const binHz = sampleRate / fftSize
  const from = Math.max(1, Math.floor(FEEDBACK_MIN_HZ / binHz))
  const to = Math.min(spectrumDb.length - 1, Math.ceil(FEEDBACK_MAX_HZ / binHz))
  let maxDb = -Infinity
  let maxBin = -1
  let sum = 0
  let count = 0
  for (let i = from; i <= to; i += 1) {
    const v = spectrumDb[i]
    if (!Number.isFinite(v)) continue
    sum += v
    count += 1
    if (v > maxDb) {
      maxDb = v
      maxBin = i
    }
  }
  if (count === 0 || maxBin < 0) return null
  if (maxDb < FEEDBACK_MIN_PEAK_DB) return null
  if (maxDb - sum / count < FEEDBACK_PROMINENCE_DB) return null
  return maxBin
}

/**
 * Avanza il rilevatore. Restituisce la frequenza da tagliare quando un
 * picco resta fermo (±1 bin) per `FEEDBACK_CONFIRM_MS`, altrimenti `null`.
 */
export function advanceFeedbackDetector(
  previous: FeedbackDetectorState,
  candidateBin: number | null,
  deltaMs: number,
  sampleRate: number,
  fftSize: number,
): { state: FeedbackDetectorState; notchHz: number | null } {
  if (candidateBin === null) return { state: createFeedbackDetectorState(), notchHz: null }
  const same = previous.bin !== null && Math.abs(previous.bin - candidateBin) <= 1
  const sustainedMs = same ? previous.sustainedMs + Math.max(0, deltaMs) : 0
  if (sustainedMs >= FEEDBACK_CONFIRM_MS) {
    return { state: createFeedbackDetectorState(), notchHz: (candidateBin * sampleRate) / fftSize }
  }
  return { state: { bin: candidateBin, sustainedMs }, notchHz: null }
}
