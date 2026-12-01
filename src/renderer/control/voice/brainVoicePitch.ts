// BRAIN VOICE — stima della fondamentale del microfono, per l'autotune della
// voce aliena (disposizione del Capo Supremo 2026-11-30: «deve dimenticarsi
// delle tonalità originali, modulazione delle tonalità tipo autotune»).
//
// È DSP della voce (brief §9: «stima della fondamentale»), non un'analisi
// musicale. Metodo YIN ridotto: funzione differenza normalizzata con media
// cumulativa, prima valle sotto soglia, interpolazione parabolica.

export const PITCH_MIN_HZ = 70
export const PITCH_MAX_HZ = 500
const YIN_THRESHOLD = 0.15
/** Sotto questo RMS non c'è voce da intonare. */
const PITCH_RMS_GATE = 0.01

export function detectPitchHz(samples: ArrayLike<number>, sampleRate: number): number | null {
  const n = samples.length
  let sum = 0
  for (let i = 0; i < n; i += 1) sum += samples[i] * samples[i]
  if (Math.sqrt(sum / n) < PITCH_RMS_GATE) return null
  const minLag = Math.max(2, Math.floor(sampleRate / PITCH_MAX_HZ))
  const maxLag = Math.min(Math.floor(n / 2), Math.ceil(sampleRate / PITCH_MIN_HZ))
  if (maxLag <= minLag + 2) return null
  const window = n - maxLag
  const diff = new Float32Array(maxLag + 1)
  for (let lag = 1; lag <= maxLag; lag += 1) {
    let d = 0
    for (let i = 0; i < window; i += 1) {
      const delta = samples[i] - samples[i + lag]
      d += delta * delta
    }
    diff[lag] = d
  }
  // Media cumulativa normalizzata.
  let running = 0
  const cmnd = new Float32Array(maxLag + 1)
  cmnd[0] = 1
  for (let lag = 1; lag <= maxLag; lag += 1) {
    running += diff[lag]
    cmnd[lag] = running > 0 ? (diff[lag] * lag) / running : 1
  }
  let tau = -1
  for (let lag = minLag; lag <= maxLag; lag += 1) {
    if (cmnd[lag] < YIN_THRESHOLD) {
      while (lag + 1 <= maxLag && cmnd[lag + 1] < cmnd[lag]) lag += 1
      tau = lag
      break
    }
  }
  if (tau < 0) return null
  // Interpolazione parabolica attorno alla valle.
  const a = cmnd[tau - 1] ?? cmnd[tau]
  const b = cmnd[tau]
  const c = cmnd[tau + 1] ?? cmnd[tau]
  const denominator = a - 2 * b + c
  const refined = denominator !== 0 ? tau + (a - c) / (2 * denominator) : tau
  const hz = sampleRate / refined
  return hz >= PITCH_MIN_HZ && hz <= PITCH_MAX_HZ ? hz : null
}

/** Semitoni per portare `fromHz` su `toHz`, limitati a ±12. */
export function tuneSemitones(fromHz: number, toHz: number): number {
  const s = 12 * Math.log2(toHz / fromHz)
  return Math.max(-12, Math.min(12, s))
}
