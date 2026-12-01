import { describe, expect, it } from 'vitest'
import { detectPitchHz, tuneSemitones } from './brainVoicePitch'

const SR = 44_100

function voiceLike(hz: number, n = 2048): Float32Array {
  // Fondamentale con armoniche, come una vocale.
  const s = new Float32Array(n)
  for (let i = 0; i < n; i += 1) {
    const t = i / SR
    s[i] = 0.3 * Math.sin(2 * Math.PI * hz * t) + 0.15 * Math.sin(4 * Math.PI * hz * t) + 0.08 * Math.sin(6 * Math.PI * hz * t)
  }
  return s
}

describe('BRAIN VOICE — fondamentale della voce', () => {
  it('stima la fondamentale di una voce maschile e femminile', () => {
    for (const hz of [95, 130, 210, 320]) {
      const detected = detectPitchHz(voiceLike(hz), SR)
      expect(detected).not.toBeNull()
      expect(Math.abs((detected ?? 0) - hz) / hz).toBeLessThan(0.02)
    }
  })

  it('silenzio e rumore non danno nota', () => {
    expect(detectPitchHz(new Float32Array(2048), SR)).toBeNull()
    const noise = new Float32Array(2048)
    let x = 12345
    for (let i = 0; i < noise.length; i += 1) {
      x = (x * 1103515245 + 12345) >>> 0
      noise[i] = ((x / 4294967296) * 2 - 1) * 0.3
    }
    expect(detectPitchHz(noise, SR)).toBeNull()
  })

  it('correzione in semitoni, limitata a un\'ottava', () => {
    expect(tuneSemitones(220, 110)).toBeCloseTo(-12, 6)
    expect(tuneSemitones(110, 110 * Math.pow(2, 7 / 12))).toBeCloseTo(7, 6)
    expect(tuneSemitones(400, 50)).toBe(-12)
  })
})
