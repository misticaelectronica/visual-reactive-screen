import { describe, expect, it } from 'vitest'
import type { BrainVoiceRhythmPayload } from '@shared/types'
import { ALIENA_KEY_HZ, NEUTRAL_RHYTHM_MOD, voiceRhythmMod } from './brainVoiceRhythm'

function rhythm(partial: Partial<BrainVoiceRhythmPayload>): BrainVoiceRhythmPayload {
  return { active: true, beatIndex: 0, beatPhase: 0, beatPulse: 0, kickEnvelope: 0, beatDurationMs: 500, ...partial }
}

describe('BRAIN VOICE — ritmo nella voce aliena', () => {
  it('solo nel carattere aliena', () => {
    expect(voiceRhythmMod('metamorphosis', 'pressurized', rhythm({}), 1)).toEqual(NEUTRAL_RHYTHM_MOD)
    expect(voiceRhythmMod('profonda', 'pressurized', rhythm({}), 1)).toEqual(NEUTRAL_RHYTHM_MOD)
  })

  it('senza ritmo attivo nessun battito simulato: intonata sulla tonica, ferma', () => {
    for (const r of [null, rhythm({ active: false })]) {
      const mod = voiceRhythmMod('aliena', 'pressurized', r, 1)
      expect(mod.tuneHz).toBe(ALIENA_KEY_HZ)
      expect(mod.flangerRateHz).toBeNull()
      expect(mod.kick).toBe(0)
    }
  })

  it('la nota cambia a ogni battito nella pressurizzazione', () => {
    const notes = [0, 1, 2, 3].map((i) => voiceRhythmMod('aliena', 'pressurized', rhythm({ beatIndex: i }), 1).tuneHz)
    expect(new Set(notes).size).toBe(4)
  })

  it('nella decompressione i passi sono più lenti', () => {
    const a = voiceRhythmMod('aliena', 'decompression', rhythm({ beatIndex: 0 }), 1).tuneHz
    const b = voiceRhythmMod('aliena', 'decompression', rhythm({ beatIndex: 1 }), 1).tuneHz
    expect(a).toBe(b)
  })

  it('velocità agganciate al tempo; il kick illumina il timbro', () => {
    const slow = voiceRhythmMod('aliena', 'respiro-alto', rhythm({ beatDurationMs: 600 }), 1)
    const fast = voiceRhythmMod('aliena', 'respiro-alto', rhythm({ beatDurationMs: 400, kickEnvelope: 0.8 }), 1)
    expect(fast.flangerRateHz ?? 0).toBeGreaterThan(slow.flangerRateHz ?? 0)
    expect(fast.echoRightSec ?? 1).toBeLessThan(slow.echoRightSec ?? 0)
    expect(fast.kick).toBeCloseTo(0.8, 6)
    expect(slow.echoRightSec ?? 2).toBeLessThanOrEqual(0.95)
  })

  it('VOICE INTENSITY scala autotune e kick', () => {
    const mod = voiceRhythmMod('aliena', 'pressurized', rhythm({ beatIndex: 1, kickEnvelope: 1 }), 0)
    expect(mod.tuneAmount).toBe(0)
    expect(mod.kick).toBe(0)
  })

  it('le note restano basse, attorno alla tonica cavernosa', () => {
    for (let i = 0; i < 8; i += 1) {
      const hz = voiceRhythmMod('aliena', 'pressurized', rhythm({ beatIndex: i }), 1).tuneHz ?? 0
      expect(hz).toBeGreaterThanOrEqual(ALIENA_KEY_HZ * Math.pow(2, -2 / 12) - 0.01)
      expect(hz).toBeLessThan(220)
    }
  })
})
