// BRAIN VOICE — il ritmo nella voce aliena (disposizione del Capo Supremo
// 2026-11-30: «deve essere più presente e potente l'effetto del ritmo su
// nota, tono e cambio di velocità»). Supera per decisione del Capo Supremo
// il brief Audio §6 (nessun transiente muove il pitch) e l'esclusione di
// beat e kick dalla V1.
//
// - NOTA: a ogni passo ritmico l'intonazione salta su una nota di una breve
//   figura, scelta dal regime. Il passo è dato da `beatIndex` del clock
//   dell'Output: nessun rilevamento nuovo.
// - TONO: il kick illumina il metallo (portante più alta, più ring).
// - VELOCITÀ: flanger ed eco agganciati alla durata del battito.
//
// Senza ritmo attivo (silenzio, ritmo non agganciato, uscita chiusa) la voce
// resta intonata sulla tonica, senza figura né velocità a tempo: nessun
// battito simulato.

import type { BrainVoicePerceptionPayload, BrainVoiceRhythmPayload } from '@shared/types'
import type { BrainVoiceCharacter } from './brainVoiceGrammar'

export type BrainVoiceRhythmMod = {
  /** Semitoni aggiunti al pitch del carattere (senza autotune). */
  pitchOffset: number
  /**
   * Autotune (carattere «aliena»): nota bersaglio in Hz su cui la voce viene
   * intonata, dimenticando la propria intonazione; `null` = nessun autotune.
   */
  tuneHz: number | null
  /** Quota dell'autotune, 0…1 (VOICE INTENSITY). */
  tuneAmount: number
  /** Inviluppo del kick, 0…1: illumina il metallo. */
  kick: number
  /** Velocità del flanger agganciata al tempo, Hz; `null` = libera. */
  flangerRateHz: number | null
  /** Tempi dell'eco agganciati al tempo, secondi; `null` = fissi. */
  echoLeftSec: number | null
  echoRightSec: number | null
}

export const NEUTRAL_RHYTHM_MOD: BrainVoiceRhythmMod = {
  pitchOffset: 0,
  tuneHz: null,
  tuneAmount: 0,
  kick: 0,
  flangerRateHz: null,
  echoLeftSec: null,
  echoRightSec: null,
}

type Figure = { notes: number[]; beatsPerStep: number; flangerCyclesPerBeat: number }

/** Figure in semitoni sopra il pitch del carattere, per regime. */
const FIGURES: Record<BrainVoicePerceptionPayload['regime'], Figure> = {
  // Più pressione, passi più fitti e salti più ampi.
  pressurized: { notes: [0, 7, 3, 10], beatsPerStep: 1, flangerCyclesPerBeat: 2 },
  'respiro-alto': { notes: [0, 5, 7, 5], beatsPerStep: 1, flangerCyclesPerBeat: 1 },
  decompression: { notes: [0, 3, 5, 3], beatsPerStep: 2, flangerCyclesPerBeat: 0.5 },
  'respiro-profondo': { notes: [0, -2], beatsPerStep: 2, flangerCyclesPerBeat: 0.25 },
  unresolved: { notes: [0, 5], beatsPerStep: 2, flangerCyclesPerBeat: 0.5 },
}

const MAX_ECHO_SEC = 0.95
/** Tonica dell'autotune: La a 110 Hz (A2), bassa e cavernosa («più verso il caverno»). */
export const ALIENA_KEY_HZ = 110

export function voiceRhythmMod(
  character: BrainVoiceCharacter,
  regime: BrainVoicePerceptionPayload['regime'] | null,
  rhythm: BrainVoiceRhythmPayload | null,
  intensity: number,
): BrainVoiceRhythmMod {
  if (character !== 'aliena') return NEUTRAL_RHYTHM_MOD
  const k = Math.max(0, Math.min(1, intensity))
  // Senza ritmo la voce resta intonata sulla tonica, senza figura.
  const steady: BrainVoiceRhythmMod = { ...NEUTRAL_RHYTHM_MOD, tuneHz: ALIENA_KEY_HZ, tuneAmount: k }
  if (!rhythm || !rhythm.active) return steady
  const beatSec = rhythm.beatDurationMs / 1000
  if (!Number.isFinite(beatSec) || beatSec <= 0.2 || beatSec > 2) return steady
  const figure = FIGURES[regime ?? 'unresolved'] ?? FIGURES.unresolved
  const step = Math.floor(Math.max(0, rhythm.beatIndex) / figure.beatsPerStep)
  const note = figure.notes[step % figure.notes.length]
  // Eco in croma puntata a sinistra e in semiminima a destra, ridotte se il
  // battito è lungo.
  let left = beatSec * 0.75
  let right = beatSec
  while (right > MAX_ECHO_SEC) {
    left /= 2
    right /= 2
  }
  return {
    pitchOffset: 0,
    tuneHz: ALIENA_KEY_HZ * Math.pow(2, note / 12),
    tuneAmount: k,
    kick: Math.max(0, Math.min(1, rhythm.kickEnvelope)) * k,
    flangerRateHz: figure.flangerCyclesPerBeat / beatSec,
    echoLeftSec: left,
    echoRightSec: right,
  }
}
