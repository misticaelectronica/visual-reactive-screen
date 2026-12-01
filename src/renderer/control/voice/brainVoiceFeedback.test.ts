import { describe, expect, it } from 'vitest'
import {
  advanceFeedbackDetector,
  createFeedbackDetectorState,
  findFeedbackCandidate,
} from './brainVoiceFeedback'

const SR = 44_100
const FFT = 4_096
const BIN_HZ = SR / FFT

function spectrum(floorDb: number, peaks: Array<[number, number]>): Float32Array {
  const s = new Float32Array(FFT / 2).fill(floorDb)
  for (const [hz, db] of peaks) s[Math.round(hz / BIN_HZ)] = db
  return s
}

describe('BRAIN VOICE — anti-larsen', () => {
  it('riconosce un fischio stretto sopra lo spettro', () => {
    const bin = findFeedbackCandidate(spectrum(-90, [[2_500, -20]]), SR, FFT)
    expect(bin).toBe(Math.round(2_500 / BIN_HZ))
  })

  it('ignora la voce: spettro pieno senza un picco isolato', () => {
    const s = spectrum(-45, [[200, -30], [400, -32], [600, -34], [800, -36]])
    expect(findFeedbackCandidate(s, SR, FFT)).toBeNull()
  })

  it('ignora il silenzio e i picchi troppo deboli', () => {
    expect(findFeedbackCandidate(spectrum(-120, [[2_500, -60]]), SR, FFT)).toBeNull()
  })

  it('taglia solo quando il picco resta fermo', () => {
    const bin = Math.round(2_500 / BIN_HZ)
    let state = createFeedbackDetectorState()
    let notch: number | null = null
    for (let t = 0; t < 400 && notch === null; t += 30) {
      const r = advanceFeedbackDetector(state, bin, 30, SR, FFT)
      state = r.state
      notch = r.notchHz
    }
    expect(notch).not.toBeNull()
    expect(Math.abs((notch ?? 0) - 2_500)).toBeLessThan(BIN_HZ)
  })

  it('un picco che si muove (intonazione) non viene tagliato', () => {
    let state = createFeedbackDetectorState()
    for (let i = 0; i < 40; i += 1) {
      const r = advanceFeedbackDetector(state, 50 + (i % 2) * 4, 30, SR, FFT)
      state = r.state
      expect(r.notchHz).toBeNull()
    }
  })
})
