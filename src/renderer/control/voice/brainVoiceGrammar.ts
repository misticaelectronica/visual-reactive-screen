// BRAIN VOICE — METAMORPHOSIS (PIANO-072).
//
// Grammatica pura: dallo stato percettivo di Brain alla forma della voce.
// Nessun Web Audio qui, così la grammatica si verifica nei test.
//
// Brief `AUDIO-VOICE-001` e nota del Vicario: i regimi definiscono la natura
// della materia vocale, i segnali continui la mantengono viva. Le quattro
// regioni non sono preset: la forma corrente insegue il bersaglio con due
// tempi, metamorfosi (CORPO, MATERIA: 0,5–3 s) e memoria (SPAZIO: 3–15 s).
// Nessun transiente, `beatPulse` o `kickEnvelope`: esclusi dalla V1.

import type { BrainVoicePerceptionPayload } from '@shared/types'

/** Forma della voce. Escursioni approvate dalla nota del Vicario §7. */
export type BrainVoiceShape = {
  /** CORPO: semitoni equivalenti, −3 (cavernosa) … +1 (sottile). */
  formantSemitones: number
  /** MATERIA: quota della ring modulation parallela, 0…0,25. */
  ringWet: number
  /** SPAZIO: quota del riverbero, 0,05…0,25 a intensità piena. */
  reverbWet: number
  /** SPAZIO: coda del riverbero in secondi, 0,8…6. */
  reverbDecaySec: number
  /** Pitch della voce in semitoni, ≤ 0. Solo nel carattere «profonda». */
  pitchSemitones: number
  /** Distorsione (saturazione), 0…1. Caratteri «profonda» e «aliena». */
  drive: number
  /** Portante della ring modulation, Hz. Bassa = robotica, alta = metallica. */
  carrierHz: number
  /** Flanger stereo con feedback, 0…1 (carattere «aliena»). */
  flanger: number
  /** Eco ping-pong con ritorno, 0…1 (carattere «aliena»). */
  echo: number
  /** Trasmissione radio dallo spazio, 0…1 (carattere «aliena»). */
  radio: number
}

/**
 * Carattere della voce. `metamorphosis` è la grammatica approvata dalla nota
 * del Vicario. `profonda` è la disposizione del Capo Supremo 2026-11-30
 * («distorsioni potentissime», timbro alla Amanda Lear): voce più bassa,
 * formanti più profondi, saturazione forte, metallo fino al 50%. Supera per
 * decisione del Capo Supremo pitch 0, ring ≤ 25% e assenza di saturazione.
 */
export type BrainVoiceCharacter = 'metamorphosis' | 'profonda' | 'aliena'

// Carattere «aliena» (disposizione del Capo Supremo 2026-11-30: «voce da
// alien robotica spaziale profonda»): ancora più bassa, metallo robotico
// forte con portante bassa e lenta, spazio largo e lungo.

export const VOICE_FORMANT_RANGE = { min: -3, max: 1 } as const
export const VOICE_RING_WET_MAX = 0.25
export const VOICE_REVERB_WET_RANGE = { min: 0.05, max: 0.25 } as const
export const VOICE_REVERB_DECAY_RANGE = { min: 0.8, max: 6 } as const

/**
 * Identità di base: la natura originale della voce. È dove la voce torna nel
 * silenzio musicale e dove la porta VOICE INTENSITY al minimo.
 */
export const VOICE_BASE_SHAPE: BrainVoiceShape = {
  formantSemitones: 0,
  ringWet: 0,
  reverbWet: 0,
  reverbDecaySec: VOICE_REVERB_DECAY_RANGE.min,
  pitchSemitones: 0,
  drive: 0,
  carrierHz: 150,
  flanger: 0,
  echo: 0,
  radio: 0,
}

/** Carattere «profonda»: escursioni proprie. */
export const PROFONDA_PITCH_SEMITONES = -5
export const PROFONDA_FORMANT_MIN = -4.5
export const PROFONDA_RING_WET_MAX = 0.5

/** Identità di base del carattere: dove la voce torna nel silenzio musicale. */
// −7 suonava come una voce camuffata da servizio giornalistico (riscontro
// del Capo Supremo): il pitch scende poco, il robotico lo fanno metallo,
// flanger ed eco con ritorno.
// Poi «troppo spaventosa, troppo cupa»: la tonalità sale, formanti chiari,
// metallo brillante.
// Poi «squillante, non lo deve essere: più verso il caverno, deve
// dimenticarsi delle tonalità originali, autotune»: il pitch lo decide
// l'autotune sulla tonica La a 110 Hz (`brainVoiceRhythm`), qui nessuno spostamento
// fisso; formanti bassi, metallo su portante bassa.
export const ALIENA_PITCH_SEMITONES = 0
export const ALIENA_RING_WET_MAX = 0.9
export const ALIENA_REVERB_WET_MAX = 0.35

export function characterBaseShape(character: BrainVoiceCharacter): BrainVoiceShape {
  if (character === 'aliena') {
    return {
      formantSemitones: -2.5,
      ringWet: 0.35,
      reverbWet: 0.15,
      reverbDecaySec: 4,
      pitchSemitones: ALIENA_PITCH_SEMITONES,
      drive: 0.2,
      carrierHz: 60,
      flanger: 0.6,
      echo: 0.4,
      radio: 1,
    }
  }
  if (character !== 'profonda') return { ...VOICE_BASE_SHAPE }
  return {
    formantSemitones: -1.5,
    ringWet: 0,
    reverbWet: 0,
    reverbDecaySec: VOICE_REVERB_DECAY_RANGE.min,
    pitchSemitones: PROFONDA_PITCH_SEMITONES,
    drive: 0.3,
    carrierHz: 150,
    flanger: 0,
    echo: 0,
    radio: 0,
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

function clamp01(value: number): number {
  return Number.isFinite(value) ? clamp(value, 0, 1) : 0
}

function clampShape(shape: BrainVoiceShape): BrainVoiceShape {
  return {
    formantSemitones: clamp(shape.formantSemitones, VOICE_FORMANT_RANGE.min, VOICE_FORMANT_RANGE.max),
    ringWet: clamp(shape.ringWet, 0, VOICE_RING_WET_MAX),
    reverbWet: clamp(shape.reverbWet, VOICE_REVERB_WET_RANGE.min, VOICE_REVERB_WET_RANGE.max),
    reverbDecaySec: clamp(
      shape.reverbDecaySec,
      VOICE_REVERB_DECAY_RANGE.min,
      VOICE_REVERB_DECAY_RANGE.max,
    ),
    pitchSemitones: 0,
    drive: 0,
    carrierHz: ringCarrierHz(shape.ringWet),
    flanger: 0,
    echo: 0,
    radio: 0,
  }
}

/**
 * Carattere «aliena» sopra la regione del regime: pitch fermo, metallo
 * robotico che cresce con la pressione (Pressurizzazione la più robotica,
 * Respiro Profondo la meno), spazio sempre largo, portante che sale piano
 * con la pressione.
 */
function applyAliena(shape: BrainVoiceShape, perception: BrainVoicePerceptionPayload): BrainVoiceShape {
  const pressure = clamp01(perception.perceptualPressure)
  const regimeRing =
    perception.regime === 'pressurized' ? 0.1 : perception.regime === 'respiro-profondo' ? -0.1 : 0
  return {
    formantSemitones: clamp(shape.formantSemitones - 1.5, -3, -1.5),
    ringWet: clamp(0.6 + 0.3 * pressure + regimeRing, 0, ALIENA_RING_WET_MAX),
    // Cavernosa ma presente: riverbero lungo a quota contenuta.
    reverbWet: clamp(shape.reverbWet + 0.05, 0, ALIENA_REVERB_WET_MAX),
    reverbDecaySec: clamp(Math.max(shape.reverbDecaySec, 3.5), 3.5, VOICE_REVERB_DECAY_RANGE.max),
    pitchSemitones: ALIENA_PITCH_SEMITONES,
    drive: clamp(0.25 + 0.3 * pressure, 0, 1),
    carrierHz: 55 + 45 * pressure,
    flanger: clamp(0.6 + 0.4 * pressure, 0, 1),
    // Lo spazio si apre nei passaggi verso il basso e nei respiri profondi.
    echo: clamp(
      0.45 + (perception.regime === 'decompression' || perception.regime === 'respiro-profondo' ? 0.3 : 0)
        + 0.25 * clamp01(perception.residual),
      0,
      1,
    ),
    // Trasmissione radio dallo spazio (Capo Supremo): sempre piena.
    radio: 1,
  }
}

/**
 * Carattere «profonda» sopra la regione del regime: il pitch resta fermo
 * (non insegue la musica), i formanti scendono, la pressione spinge la
 * distorsione e il metallo. Pressurizzazione la più sporca, Respiro Profondo
 * la più scura e meno distorta.
 */
function applyProfonda(shape: BrainVoiceShape, perception: BrainVoicePerceptionPayload): BrainVoiceShape {
  const pressure = clamp01(perception.perceptualPressure)
  const regimeDrive =
    perception.regime === 'pressurized' ? 0.2 : perception.regime === 'respiro-profondo' ? -0.15 : 0
  return {
    ...shape,
    formantSemitones: clamp(shape.formantSemitones - 1.5, PROFONDA_FORMANT_MIN, VOICE_FORMANT_RANGE.max),
    ringWet: clamp(shape.ringWet * 2, 0, PROFONDA_RING_WET_MAX),
    carrierHz: ringCarrierHz(clamp(shape.ringWet * 2, 0, PROFONDA_RING_WET_MAX)),
    pitchSemitones: PROFONDA_PITCH_SEMITONES,
    drive: clamp(0.45 + 0.4 * pressure + regimeDrive, 0, 1),
  }
}

/**
 * Bersaglio a intensità piena per lo stato percettivo corrente. Valori di
 * partenza per il collaudo, non tarature definitive (brief §13).
 *
 * - Respiro Alto: compatta, presente, leggermente metallica, spazio
 *   controllato.
 * - Respiro Profondo: cavernosa, organica, spaziale, code persistenti.
 * - Pressurizzazione: si condensa con la pressione; la materia artificiale
 *   cresce, lo spazio si contrae.
 * - Decompressione: la materia metallica cede, lo spazio si apre, le code
 *   si allungano con `residual`.
 * - `unresolved` (avvio, prima che il mondo si assesti): vicino alla base.
 *
 * `pressureTrend` apre o contrae appena lo spazio (brief §5, «Reverb mix»);
 * `residual` allunga la coda (brief §5, «Reverb decay»).
 */
export function voiceTargetForPerception(
  perception: BrainVoicePerceptionPayload,
  character: BrainVoiceCharacter = 'metamorphosis',
): BrainVoiceShape {
  const pressure = clamp01(perception.perceptualPressure)
  const residual = clamp01(perception.residual)
  let shape: Omit<BrainVoiceShape, 'pitchSemitones' | 'drive' | 'carrierHz' | 'flanger' | 'echo' | 'radio'>
  switch (perception.regime) {
    case 'respiro-alto':
      shape = {
        formantSemitones: 0.5,
        ringWet: 0.06 + 0.06 * pressure,
        reverbWet: 0.08,
        reverbDecaySec: 1.2 + 1.0 * residual,
      }
      break
    case 'respiro-profondo':
      shape = {
        formantSemitones: -3,
        ringWet: 0.02,
        reverbWet: 0.22,
        reverbDecaySec: 4 + 2 * residual,
      }
      break
    case 'pressurized':
      shape = {
        formantSemitones: pressure,
        ringWet: 0.1 + 0.15 * pressure,
        reverbWet: 0.06,
        reverbDecaySec: 0.8 + 0.6 * residual,
      }
      break
    case 'decompression':
      shape = {
        formantSemitones: -1.5,
        ringWet: 0.03,
        reverbWet: 0.18 + 0.07 * residual,
        reverbDecaySec: 3 + 3 * residual,
      }
      break
    default:
      shape = {
        formantSemitones: 0,
        ringWet: 0.05 * pressure,
        reverbWet: 0.08,
        reverbDecaySec: 1.5,
      }
  }
  const trendSpace =
    perception.pressureTrend === 'rising' ? -0.03 : perception.pressureTrend === 'falling' ? 0.03 : 0
  const regionShape = clampShape({
    ...shape,
    pitchSemitones: 0,
    drive: 0,
    carrierHz: 0,
    flanger: 0,
    echo: 0,
    radio: 0,
    reverbWet: shape.reverbWet + trendSpace,
  })
  if (character === 'profonda') return applyProfonda(regionShape, perception)
  if (character === 'aliena') return applyAliena(regionShape, perception)
  return regionShape
}

/**
 * VOICE INTENSITY: interpola fra l'identità di base (0) e la grammatica
 * piena (1), conservando le relazioni interne della forma.
 */
export function applyVoiceIntensity(shape: BrainVoiceShape, intensity: number): BrainVoiceShape {
  const k = clamp01(intensity)
  const lerp = (base: number, full: number) => base + (full - base) * k
  return {
    formantSemitones: lerp(VOICE_BASE_SHAPE.formantSemitones, shape.formantSemitones),
    ringWet: lerp(VOICE_BASE_SHAPE.ringWet, shape.ringWet),
    reverbWet: lerp(VOICE_BASE_SHAPE.reverbWet, shape.reverbWet),
    reverbDecaySec: lerp(VOICE_BASE_SHAPE.reverbDecaySec, shape.reverbDecaySec),
    pitchSemitones: lerp(VOICE_BASE_SHAPE.pitchSemitones, shape.pitchSemitones),
    drive: lerp(VOICE_BASE_SHAPE.drive, shape.drive),
    carrierHz: lerp(VOICE_BASE_SHAPE.carrierHz, shape.carrierHz),
    flanger: lerp(VOICE_BASE_SHAPE.flanger, shape.flanger),
    echo: lerp(VOICE_BASE_SHAPE.echo, shape.echo),
    radio: lerp(VOICE_BASE_SHAPE.radio, shape.radio),
  }
}

// --- Tempi della trasformazione -------------------------------------------

/** Cambio di carattere: il pitch scivola in circa mezzo secondo, mai a scatto. */
export const PITCH_TAU_MS = 500
/** Memoria di una breve interruzione musicale prima di tornare alla base. */
export const VOICE_SILENCE_HOLD_MS = 3_000
/** Ritorno all'identità di base nel silenzio musicale (scala «memoria»). */
export const VOICE_SILENCE_RETURN_TAU_MS = 8_000

/**
 * Metamorfosi (CORPO, MATERIA): 0,5–3 s. `persistence` alta stabilizza
 * l'identità (più lenta), `change` alto accelera la metamorfosi. Nessuno dei
 * due decide *quale* forma: solo con che velocità la si raggiunge (brief §5).
 */
export function metamorphosisTauMs(perception: BrainVoicePerceptionPayload): number {
  const persistence = clamp01(perception.persistence)
  const change = clamp01(perception.change)
  return clamp(1_500 * (1 + persistence) * (1 - 0.6 * change), 500, 3_000)
}

/** Memoria (SPAZIO): 3–15 s, più lenta quando `residual` è alto. */
export function memoryTauMs(perception: BrainVoicePerceptionPayload): number {
  return clamp(4_000 + 8_000 * clamp01(perception.residual), 3_000, 15_000)
}

export type BrainVoiceGrammarState = {
  /** Forma a intensità piena raggiunta finora (prima di VOICE INTENSITY). */
  shape: BrainVoiceShape
  /** Da quanto la musica è assente (o lo stato percettivo non arriva). */
  silenceMs: number
}

export function createInitialVoiceGrammarState(): BrainVoiceGrammarState {
  return { shape: { ...VOICE_BASE_SHAPE }, silenceMs: 0 }
}

function follow(current: number, target: number, deltaMs: number, tauMs: number): number {
  const alpha = 1 - Math.exp(-Math.max(0, deltaMs) / Math.max(1, tauMs))
  return current + (target - current) * alpha
}

/**
 * Avanza la forma della voce. `perception` è `null` quando lo stato
 * percettivo non arriva (uscita chiusa o in ritardo): come il silenzio
 * musicale, non come Respiro Profondo (brief §8).
 *
 * La forma evolve sempre, anche quando il performer tace (nota §6): quando
 * riprende a parlare, la voce ha già la natura raggiunta da Brain.
 */
export function advanceVoiceGrammar(
  previous: BrainVoiceGrammarState,
  perception: BrainVoicePerceptionPayload | null,
  deltaMs: number,
  character: BrainVoiceCharacter = 'metamorphosis',
): BrainVoiceGrammarState {
  const musicPresent = perception !== null && perception.musicPresent
  if (!musicPresent) {
    const silenceMs = previous.silenceMs + Math.max(0, deltaMs)
    // Breve interruzione: la voce conserva la memoria timbrica.
    if (silenceMs < VOICE_SILENCE_HOLD_MS) {
      const pitchSemitones = follow(
        previous.shape.pitchSemitones,
        characterBaseShape(character).pitchSemitones,
        deltaMs,
        PITCH_TAU_MS,
      )
      return { shape: { ...previous.shape, pitchSemitones }, silenceMs }
    }
    const tau = VOICE_SILENCE_RETURN_TAU_MS
    const s = previous.shape
    const base = characterBaseShape(character)
    // Il pitch del carattere non aspetta il silenzio lungo: è identità, non
    // stato musicale.
    return {
      silenceMs,
      shape: {
        formantSemitones: follow(s.formantSemitones, base.formantSemitones, deltaMs, tau),
        ringWet: follow(s.ringWet, base.ringWet, deltaMs, tau),
        reverbWet: follow(s.reverbWet, base.reverbWet, deltaMs, tau),
        reverbDecaySec: follow(s.reverbDecaySec, base.reverbDecaySec, deltaMs, tau),
        pitchSemitones: follow(s.pitchSemitones, base.pitchSemitones, deltaMs, PITCH_TAU_MS),
        drive: follow(s.drive, base.drive, deltaMs, tau),
        carrierHz: follow(s.carrierHz, base.carrierHz, deltaMs, tau),
        flanger: follow(s.flanger, base.flanger, deltaMs, tau),
        echo: follow(s.echo, base.echo, deltaMs, tau),
        radio: follow(s.radio, base.radio, deltaMs, tau),
      },
    }
  }
  const target = voiceTargetForPerception(perception, character)
  const metaTau = metamorphosisTauMs(perception)
  const memTau = memoryTauMs(perception)
  const s = previous.shape
  return {
    silenceMs: 0,
    shape: {
      formantSemitones: follow(s.formantSemitones, target.formantSemitones, deltaMs, metaTau),
      ringWet: follow(s.ringWet, target.ringWet, deltaMs, metaTau),
      reverbWet: follow(s.reverbWet, target.reverbWet, deltaMs, memTau),
      reverbDecaySec: follow(s.reverbDecaySec, target.reverbDecaySec, deltaMs, memTau),
      pitchSemitones: follow(s.pitchSemitones, target.pitchSemitones, deltaMs, PITCH_TAU_MS),
      drive: follow(s.drive, target.drive, deltaMs, metaTau),
      carrierHz: follow(s.carrierHz, target.carrierHz, deltaMs, metaTau),
      flanger: follow(s.flanger, target.flanger, deltaMs, metaTau),
      echo: follow(s.echo, target.echo, deltaMs, memTau),
      radio: follow(s.radio, target.radio, deltaMs, metaTau),
    },
  }
}

// --- CORPO: colorazione con filtri risonanti ------------------------------
//
// Decisione d'Ingegneria dichiarata (nota del Vicario §9): non è un formant
// shifting reale. Uno spostamento vero delle risonanze richiede un'analisi a
// blocchi con decine di ms di latenza, fuori dal budget 5–10 ms. Qui quattro
// filtri IIR (latenza algoritmica nulla) spostano l'energia dello spettro
// come farebbe uno spostamento dei formanti: verso il petto quando la voce
// scende, verso la presenza quando sale.

export type BrainVoiceCorpoGains = {
  /** Shelf basso a 160 Hz, dB. */
  lowShelfDb: number
  /** Risonanza di petto a 320 Hz, dB. */
  chestDb: number
  /** Presenza a 2,6 kHz, dB. */
  presenceDb: number
  /** Shelf alto a 7 kHz, dB. */
  airDb: number
}

export function corpoFilterGains(formantSemitones: number): BrainVoiceCorpoGains {
  const s = clamp(formantSemitones, VOICE_FORMANT_RANGE.min, VOICE_FORMANT_RANGE.max)
  const depth = s < 0 ? -s / 3 : 0
  const thin = s > 0 ? s : 0
  return {
    lowShelfDb: 5 * depth - 4 * thin,
    chestDb: 4 * depth,
    presenceDb: -4 * depth + 3 * thin,
    airDb: -3 * depth + 1 * thin,
  }
}

/** Portante della ring modulation: lenta, legata alla quota di materia. */
export function ringCarrierHz(ringWet: number): number {
  return 150 + 250 * clamp01(ringWet / VOICE_RING_WET_MAX)
}
