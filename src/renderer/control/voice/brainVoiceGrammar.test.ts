import { describe, expect, it } from 'vitest'
import type { BrainVoicePerceptionPayload } from '@shared/types'
import {
  advanceVoiceGrammar,
  applyVoiceIntensity,
  characterBaseShape,
  corpoFilterGains,
  ALIENA_PITCH_SEMITONES,
  PROFONDA_PITCH_SEMITONES,
  createInitialVoiceGrammarState,
  memoryTauMs,
  metamorphosisTauMs,
  VOICE_BASE_SHAPE,
  VOICE_SILENCE_HOLD_MS,
  voiceTargetForPerception,
  type BrainVoiceGrammarState,
} from './brainVoiceGrammar'

function perception(partial: Partial<BrainVoicePerceptionPayload>): BrainVoicePerceptionPayload {
  return {
    regime: 'unresolved',
    perceptualPressure: 0.5,
    persistence: 0.5,
    change: 0.2,
    residual: 0.4,
    pressureTrend: 'stable',
    musicPresent: true,
    ...partial,
  }
}

function run(
  state: BrainVoiceGrammarState,
  p: BrainVoicePerceptionPayload | null,
  totalMs: number,
  stepMs = 30,
): BrainVoiceGrammarState {
  let s = state
  for (let t = 0; t < totalMs; t += stepMs) s = advanceVoiceGrammar(s, p, stepMs)
  return s
}

describe('BRAIN VOICE — grammatica', () => {
  it('resta nelle escursioni approvate dalla nota del Vicario', () => {
    const regimes = ['unresolved', 'pressurized', 'decompression', 'respiro-alto', 'respiro-profondo'] as const
    for (const regime of regimes) {
      for (const v of [0, 0.5, 1]) {
        for (const trend of ['rising', 'stable', 'falling'] as const) {
          const shape = voiceTargetForPerception(
            perception({ regime, perceptualPressure: v, residual: v, pressureTrend: trend }),
          )
          expect(shape.formantSemitones).toBeGreaterThanOrEqual(-3)
          expect(shape.formantSemitones).toBeLessThanOrEqual(1)
          expect(shape.ringWet).toBeGreaterThanOrEqual(0)
          expect(shape.ringWet).toBeLessThanOrEqual(0.25)
          expect(shape.reverbWet).toBeGreaterThanOrEqual(0.05)
          expect(shape.reverbWet).toBeLessThanOrEqual(0.25)
          expect(shape.reverbDecaySec).toBeGreaterThanOrEqual(0.8)
          expect(shape.reverbDecaySec).toBeLessThanOrEqual(6)
        }
      }
    }
  })

  it('distingue le quattro regioni come vuole il brief', () => {
    const alto = voiceTargetForPerception(perception({ regime: 'respiro-alto' }))
    const profondo = voiceTargetForPerception(perception({ regime: 'respiro-profondo' }))
    const press = voiceTargetForPerception(perception({ regime: 'pressurized', perceptualPressure: 0.9 }))
    const decomp = voiceTargetForPerception(perception({ regime: 'decompression' }))
    // Profondo: più cavernosa e spaziale di Alto, meno metallica.
    expect(profondo.formantSemitones).toBeLessThan(alto.formantSemitones)
    expect(profondo.reverbWet).toBeGreaterThan(alto.reverbWet)
    expect(profondo.ringWet).toBeLessThan(alto.ringWet)
    // Pressurizzazione: la materia artificiale massima, lo spazio contratto.
    expect(press.ringWet).toBeGreaterThan(alto.ringWet)
    expect(press.reverbWet).toBeLessThan(decomp.reverbWet)
    // Decompressione: la materia cede, lo spazio si apre e persiste.
    expect(decomp.ringWet).toBeLessThan(press.ringWet)
    expect(decomp.reverbDecaySec).toBeGreaterThan(press.reverbDecaySec)
  })

  it('la pressione fa crescere la materia artificiale nella pressurizzazione', () => {
    const low = voiceTargetForPerception(perception({ regime: 'pressurized', perceptualPressure: 0.1 }))
    const high = voiceTargetForPerception(perception({ regime: 'pressurized', perceptualPressure: 0.9 }))
    expect(high.ringWet).toBeGreaterThan(low.ringWet)
  })

  it('residual allunga la coda', () => {
    const short = voiceTargetForPerception(perception({ regime: 'decompression', residual: 0 }))
    const long = voiceTargetForPerception(perception({ regime: 'decompression', residual: 1 }))
    expect(long.reverbDecaySec).toBeGreaterThan(short.reverbDecaySec)
  })

  it('non commuta come un preset: un cambio di regime è una metamorfosi continua', () => {
    let s = run(createInitialVoiceGrammarState(), perception({ regime: 'respiro-alto' }), 20_000)
    const before = s.shape.formantSemitones
    s = advanceVoiceGrammar(s, perception({ regime: 'respiro-profondo' }), 30)
    // Un passo di 30 ms sposta i formanti di pochissimo.
    expect(Math.abs(s.shape.formantSemitones - before)).toBeLessThan(0.15)
    s = run(s, perception({ regime: 'respiro-profondo' }), 1_000)
    expect(s.shape.formantSemitones).toBeLessThan(before - 1)
    // Lo spazio (memoria) è più lento del corpo (metamorfosi).
    const target = voiceTargetForPerception(perception({ regime: 'respiro-profondo' }))
    const corpoProgress = (before - s.shape.formantSemitones) / (before - target.formantSemitones)
    const alto = voiceTargetForPerception(perception({ regime: 'respiro-alto' }))
    const spazioProgress = (s.shape.reverbWet - alto.reverbWet) / (target.reverbWet - alto.reverbWet)
    expect(spazioProgress).toBeLessThan(corpoProgress)
  })

  it('i tempi restano nelle scale del brief', () => {
    for (const v of [0, 0.5, 1]) {
      const p = perception({ persistence: v, change: 1 - v, residual: v })
      expect(metamorphosisTauMs(p)).toBeGreaterThanOrEqual(500)
      expect(metamorphosisTauMs(p)).toBeLessThanOrEqual(3_000)
      expect(memoryTauMs(p)).toBeGreaterThanOrEqual(3_000)
      expect(memoryTauMs(p)).toBeLessThanOrEqual(15_000)
    }
    expect(metamorphosisTauMs(perception({ change: 1, persistence: 0 }))).toBeLessThan(
      metamorphosisTauMs(perception({ change: 0, persistence: 1 })),
    )
  })

  it('il silenzio musicale non è Respiro Profondo: breve memoria, poi base', () => {
    const shaped = run(createInitialVoiceGrammarState(), perception({ regime: 'pressurized', perceptualPressure: 1 }), 30_000)
    const silent = perception({ regime: 'respiro-profondo', musicPresent: false })
    const held = run(shaped, silent, VOICE_SILENCE_HOLD_MS - 300)
    expect(held.shape).toEqual(shaped.shape)
    const returned = run(held, silent, 60_000)
    expect(returned.shape.formantSemitones).toBeCloseTo(VOICE_BASE_SHAPE.formantSemitones, 2)
    expect(returned.shape.ringWet).toBeCloseTo(0, 3)
    // Mai verso il cavernoso del Respiro Profondo.
    expect(returned.shape.formantSemitones).toBeGreaterThan(-0.1)
  })

  it('stato percettivo assente equivale al silenzio musicale', () => {
    const shaped = run(createInitialVoiceGrammarState(), perception({ regime: 'respiro-profondo' }), 30_000)
    const returned = run(shaped, null, 60_000)
    expect(returned.shape.formantSemitones).toBeCloseTo(0, 2)
  })

  it('VOICE INTENSITY: 0 è la natura originale, 1 la grammatica intera', () => {
    const full = voiceTargetForPerception(perception({ regime: 'respiro-profondo' }))
    expect(applyVoiceIntensity(full, 0)).toEqual(VOICE_BASE_SHAPE)
    expect(applyVoiceIntensity(full, 1)).toEqual(full)
    const half = applyVoiceIntensity(full, 0.5)
    expect(half.formantSemitones).toBeCloseTo(full.formantSemitones / 2, 6)
  })

  it('CORPO: neutro a 0 semitoni, petto quando scende, presenza quando sale', () => {
    expect(corpoFilterGains(0)).toEqual({ lowShelfDb: 0, chestDb: 0, presenceDb: 0, airDb: 0 })
    const deep = corpoFilterGains(-3)
    expect(deep.chestDb).toBeGreaterThan(0)
    expect(deep.presenceDb).toBeLessThan(0)
    const thin = corpoFilterGains(1)
    expect(thin.lowShelfDb).toBeLessThan(0)
    expect(thin.presenceDb).toBeGreaterThan(0)
  })

  describe('carattere «profonda» (disposizione del Capo Supremo)', () => {
    it('voce più bassa a pitch fermo, più profonda e distorta della Metamorphosis', () => {
      const p = perception({ regime: 'respiro-alto' })
      const meta = voiceTargetForPerception(p, 'metamorphosis')
      const deep = voiceTargetForPerception(p, 'profonda')
      expect(meta.pitchSemitones).toBe(0)
      expect(meta.drive).toBe(0)
      expect(deep.pitchSemitones).toBe(PROFONDA_PITCH_SEMITONES)
      expect(deep.formantSemitones).toBeLessThan(meta.formantSemitones)
      expect(deep.drive).toBeGreaterThan(0.4)
      expect(deep.ringWet).toBeGreaterThan(meta.ringWet)
    })

    it('il pitch non insegue la musica; la pressione spinge la distorsione', () => {
      const low = voiceTargetForPerception(perception({ regime: 'pressurized', perceptualPressure: 0.1 }), 'profonda')
      const high = voiceTargetForPerception(perception({ regime: 'pressurized', perceptualPressure: 1 }), 'profonda')
      expect(low.pitchSemitones).toBe(high.pitchSemitones)
      expect(high.drive).toBeGreaterThan(low.drive)
      expect(high.drive).toBeLessThanOrEqual(1)
      expect(high.ringWet).toBeLessThanOrEqual(0.5)
    })

    it('nel silenzio musicale resta profonda: torna alla base del carattere', () => {
      const s = run(createInitialVoiceGrammarState(), null, 60_000)
      const deep = run(s, null, 60_000)
      expect(deep.shape.pitchSemitones).toBeCloseTo(0, 3)
      let d = createInitialVoiceGrammarState()
      for (let t = 0; t < 60_000; t += 30) d = advanceVoiceGrammar(d, null, 30, 'profonda')
      expect(d.shape.pitchSemitones).toBeCloseTo(PROFONDA_PITCH_SEMITONES, 2)
      expect(d.shape.drive).toBeCloseTo(characterBaseShape('profonda').drive, 2)
    })

    it('il cambio di carattere fa scivolare il pitch, senza scatto', () => {
      let d = createInitialVoiceGrammarState()
      d = advanceVoiceGrammar(d, perception({}), 30, 'profonda')
      expect(d.shape.pitchSemitones).toBeGreaterThan(-0.5)
      for (let t = 0; t < 3_000; t += 30) d = advanceVoiceGrammar(d, perception({}), 30, 'profonda')
      expect(d.shape.pitchSemitones).toBeCloseTo(PROFONDA_PITCH_SEMITONES, 1)
    })
  })

  describe('carattere «aliena» (disposizione del Capo Supremo)', () => {
    it('robotica e spaziale: metallo dominante a portante bassa, flanger, eco, pitch poco sceso', () => {
      const p = perception({ regime: 'respiro-alto' })
      const deep = voiceTargetForPerception(p, 'profonda')
      const alien = voiceTargetForPerception(p, 'aliena')
      expect(alien.pitchSemitones).toBe(ALIENA_PITCH_SEMITONES)
      // Il pitch lo decide l'autotune, non uno spostamento fisso.
      expect(alien.pitchSemitones).toBe(0)
      expect(alien.formantSemitones).toBeLessThan(-1)
      // Trasmissione radio dallo spazio solo nell'aliena.
      expect(alien.radio).toBe(1)
      expect(deep.radio).toBe(0)
      expect(voiceTargetForPerception(p, 'metamorphosis').radio).toBe(0)
      expect(alien.carrierHz).toBeLessThan(110)
      expect(alien.ringWet).toBeGreaterThan(0.5)
      expect(alien.flanger).toBeGreaterThan(0.5)
      expect(alien.echo).toBeGreaterThan(0.3)
      expect(deep.flanger).toBe(0)
      expect(voiceTargetForPerception(p, 'metamorphosis').echo).toBe(0)
      expect(alien.ringWet).toBeGreaterThan(deep.ringWet)
      expect(alien.reverbDecaySec).toBeGreaterThanOrEqual(3.5)
    })

    it('la pressione rende il metallo più robotico, entro i limiti', () => {
      const low = voiceTargetForPerception(perception({ regime: 'pressurized', perceptualPressure: 0 }), 'aliena')
      const high = voiceTargetForPerception(perception({ regime: 'pressurized', perceptualPressure: 1 }), 'aliena')
      expect(high.ringWet).toBeGreaterThan(low.ringWet)
      expect(high.ringWet).toBeLessThanOrEqual(0.9)
      expect(high.pitchSemitones).toBe(low.pitchSemitones)
    })

    it('nel silenzio musicale resta aliena', () => {
      let d = createInitialVoiceGrammarState()
      for (let t = 0; t < 60_000; t += 30) d = advanceVoiceGrammar(d, null, 30, 'aliena')
      expect(d.shape.pitchSemitones).toBeCloseTo(ALIENA_PITCH_SEMITONES, 2)
      expect(d.shape.ringWet).toBeCloseTo(characterBaseShape('aliena').ringWet, 2)
    })
  })
})
