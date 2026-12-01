// BRAIN VOICE — motore Web Audio (PIANO-072).
//
// Catena, tutta su CPU con nodi nativi e senza blocchi di analisi (latenza
// algoritmica nulla):
//
//   microfono → gain → CORPO (4 filtri IIR) ─┬─ secco ───────────────┐
//                                             ├─ MATERIA (ring mod) ──┤
//                                             └─ SPAZIO (2 conv.) ────┴→ mix
//   mix → volume → protezione livello (waveshaper) → gate ON/OFF → uscita
//
// Un AudioContext proprio, separato dall'analisi musicale: un errore qui non
// tocca né l'analisi né il Visual. Il microfono serve solo al DSP della voce
// (livello, clipping, ducking del riverbero): non è una seconda analisi
// musicale (brief §9).

import {
  advanceFeedbackDetector,
  createFeedbackDetectorState,
  findFeedbackCandidate,
  type FeedbackDetectorState,
} from './brainVoiceFeedback'
import {
  corpoFilterGains,
  ringCarrierHz,
  VOICE_REVERB_DECAY_RANGE,
  type BrainVoiceShape,
} from './brainVoiceGrammar'
import { NEUTRAL_RHYTHM_MOD, type BrainVoiceRhythmMod } from './brainVoiceRhythm'
import { detectPitchHz, tuneSemitones } from './brainVoicePitch'

export type BrainVoiceEngineOptions = {
  inputDeviceId: string
  outputDeviceId: string | null
  inputGainDb: number
  outputVolume: number
}

export type BrainVoiceMeterReading = {
  /** Picco dell'ultimo blocco dopo il gain, 0…1. */
  peak: number
  /** RMS dell'ultimo blocco dopo il gain, 0…1. */
  rms: number
  /** Picco del microfono prima del gain dell'app (clip nel convertitore). */
  rawPeak: number
}

const SHORT_DECAY_SEC = VOICE_REVERB_DECAY_RANGE.min
const LONG_DECAY_SEC = VOICE_REVERB_DECAY_RANGE.max
/** Accensione morbida. */
const GATE_ON_TAU_SEC = 0.04
/** Spegnimento: attenuazione breve, code comprese (nota §10). */
const GATE_OFF_TAU_SEC = 0.06
const GATE_OFF_WAIT_MS = 360
/** I parametri seguono la forma senza scalini (la grammatica è già lenta). */
const PARAM_TAU_SEC = 0.05
/** Ducking del riverbero mentre il performer parla (brief §12). */
const DUCK_VOICE_RMS = 0.02
const DUCK_LEVEL = 0.35
const DUCK_ATTACK_TAU_SEC = 0.03
const DUCK_RELEASE_TAU_SEC = 0.25

/** Anti-larsen: notch stretti, profondi, assegnati a rotazione. */
const NOTCH_COUNT = 6
const NOTCH_GAIN_DB = -24
const NOTCH_Q = 24
const FEEDBACK_FFT_SIZE = 4096

/**
 * Pitch shifter a due linee di ritardo (carattere «profonda»): ciascuna
 * linea scorre il ritardo da 0 a `PITCH_WINDOW_SEC` e si azzera quando il
 * suo volume è nullo; le due linee sono sfasate di mezzo periodo, a potenza
 * costante. Latenza media aggiunta ≈ metà finestra (30 ms), solo quando il
 * pitch è attivo; a pitch 0 la voce passa dal ramo diretto.
 */
const PITCH_WINDOW_SEC = 0.06
/** Sotto questa entità del pitch il ramo diretto sfuma dentro quello spostato. */
const PITCH_BLEND_SEMITONES = 1.5
/** Distorsione: guadagno d'ingresso massimo nel tanh (≈ +30 dB). */
const DRIVE_MAX_GAIN = 32
/** Sotto questo RMS la distorsione tace: non amplifica rumore e casse. */
const DRIVE_GATE_RMS = 0.012

/**
 * Flanger stereo (carattere «aliena»): ritardo corto modulato con feedback,
 * i due canali in controfase. In un anello Web Audio il ritardo minimo è un
 * blocco (128 campioni ≈ 2,9 ms): la base sta sopra.
 */
const FLANGER_BASE_SEC = 0.006
const FLANGER_DEPTH_SEC = 0.0028
const FLANGER_FEEDBACK_MAX = 0.82
/** Eco ping-pong: tempi sfasati sinistra/destra, ritorno scuro. */
const ECHO_LEFT_SEC = 0.33
const ECHO_RIGHT_SEC = 0.5
const ECHO_FEEDBACK_MAX = 0.75

/**
 * Trasmissione radio dallo spazio (carattere «aliena»): banda stretta da
 * ricetrasmittente, fruscio di statica e bip di apertura/chiusura (toni
 * Quindar delle missioni Apollo). Fruscio e bip esistono solo quando il
 * performer parla: nessun suono autonomo.
 */
const RADIO_LOW_HZ = 280
const RADIO_HIGH_HZ = 3_400
const RADIO_STATIC_LEVEL = 0.05
const RADIO_SPEECH_RMS = 0.02
/** Pausa dopo la quale la trasmissione si chiude (bip di chiusura). */
const RADIO_CLOSE_MS = 700
const QUINDAR_OPEN_HZ = 2_525
const QUINDAR_CLOSE_HZ = 2_475
const QUINDAR_SEC = 0.25
const QUINDAR_LEVEL = 0.12

type SinkCapableContext = AudioContext & { setSinkId?: (id: string) => Promise<void> }

function dbToGain(db: number): number {
  return Math.pow(10, db / 20)
}

/** Risposta all'impulso: rumore stereo con decadimento esponenziale (−60 dB a `decaySec`). */
function createImpulseResponse(ctx: BaseAudioContext, decaySec: number, seed: number): AudioBuffer {
  const length = Math.max(1, Math.round(ctx.sampleRate * decaySec))
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate)
  let state = seed >>> 0
  const random = () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 4294967296
  }
  for (let channel = 0; channel < 2; channel += 1) {
    const data = buffer.getChannelData(channel)
    for (let i = 0; i < length; i += 1) {
      const t = i / ctx.sampleRate
      data[i] = (random() * 2 - 1) * Math.exp((-6.9 * t) / decaySec)
    }
  }
  return buffer
}

/**
 * Protezione del livello d'uscita senza lookahead: lineare fino a 0,7, poi
 * ginocchio morbido verso ±0,98. Il DynamicsCompressorNode di Chromium
 * aggiunge un ritardo interno di alcuni ms, fuori budget per la voce.
 */
function createSafetyCurve(): Float32Array<ArrayBuffer> {
  const size = 2048
  const curve = new Float32Array(new ArrayBuffer(size * 4))
  const knee = 0.7
  const ceiling = 0.98
  for (let i = 0; i < size; i += 1) {
    const x = (i / (size - 1)) * 2 - 1
    const ax = Math.abs(x)
    const y = ax <= knee ? ax : knee + (ceiling - knee) * Math.tanh((ax - knee) / (ceiling - knee))
    curve[i] = Math.sign(x) * y
  }
  return curve
}

/** Curva della distorsione: tanh pieno, simmetrico. */
function createDriveCurve(): Float32Array<ArrayBuffer> {
  const size = 4096
  const curve = new Float32Array(new ArrayBuffer(size * 4))
  for (let i = 0; i < size; i += 1) {
    const x = (i / (size - 1)) * 2 - 1
    curve[i] = Math.tanh(x * 3) / Math.tanh(3)
  }
  return curve
}

export class BrainVoiceEngine {
  readonly inputDeviceId: string
  private readonly ctx: SinkCapableContext
  private readonly stream: MediaStream
  private readonly source: MediaStreamAudioSourceNode
  private readonly inputGain: GainNode
  private readonly inputAnalyser: AnalyserNode
  private readonly analyserBuffer: Float32Array<ArrayBuffer>
  private readonly rawAnalyser: AnalyserNode
  private readonly notches: BiquadFilterNode[]
  private readonly feedbackAnalyser: AnalyserNode
  private readonly feedbackSpectrum: Float32Array<ArrayBuffer>
  private feedbackState: FeedbackDetectorState = createFeedbackDetectorState()
  private nextNotch = 0
  private lastTickAt = 0
  /** Frequenze tagliate dall'anti-larsen, per il pannello. */
  readonly notchedHz: number[] = []
  private readonly pitchDirect: GainNode
  private readonly pitchShifted: GainNode
  private readonly pitchSources: AudioBufferSourceNode[]
  private readonly pitchDelays: DelayNode[] = []
  private readonly pitchDepths: GainNode[] = []
  private pitchUp = false
  /** Fondamentale della voce stimata nell'ultimo tick (autotune). */
  private voiceHz: number | null = null
  /** Ultima correzione dell'autotune, tenuta quando la voce non ha nota. */
  private heldTuneSemitones = 0
  private tuneActive = false
  private readonly echoLeft: DelayNode
  private readonly echoRight: DelayNode
  private readonly driveIn: GainNode
  private readonly driveWet: GainNode
  private readonly driveDry: GainNode
  private readonly driveGate: GainNode
  private driveAmount = 0
  private readonly voiceDry: GainNode
  private readonly flangerLfo: OscillatorNode
  private readonly flangerWet: GainNode
  private readonly flangerFeedback: GainNode[]
  private readonly echoWet: GainNode
  private readonly echoFeedback: GainNode[]
  private readonly radioDry: GainNode
  private readonly radioWet: GainNode
  private readonly staticGate: GainNode
  private readonly staticSource: AudioBufferSourceNode
  private readonly quindar: OscillatorNode
  private readonly quindarGain: GainNode
  private radioAmount = 0
  private transmitting = false
  private lastSpeechAt = 0
  private readonly lowShelf: BiquadFilterNode
  private readonly chest: BiquadFilterNode
  private readonly presence: BiquadFilterNode
  private readonly air: BiquadFilterNode
  private readonly ringCarrier: OscillatorNode
  private readonly ringMultiplier: GainNode
  private readonly ringWet: GainNode
  private readonly reverbSend: GainNode
  private readonly shortTail: GainNode
  private readonly longTail: GainNode
  private readonly duck: GainNode
  private readonly volume: GainNode
  private readonly gate: GainNode
  private readonly allNodes: AudioNode[]
  private readonly onTrackEnded: () => void
  private stopped = false

  private constructor(ctx: SinkCapableContext, stream: MediaStream, options: BrainVoiceEngineOptions, onEnded: () => void) {
    this.inputDeviceId = options.inputDeviceId
    this.ctx = ctx
    this.stream = stream
    // I parametri automatizzati si inizializzano con setValueAtTime, mai con
    // `.value = …`: in Electron 33 il setter blocca le automazioni seguenti
    // (verificato 2026-11-30: il gate restava a 0 e la voce era muta).
    const now = ctx.currentTime

    this.source = ctx.createMediaStreamSource(stream)
    this.inputGain = ctx.createGain()
    this.inputGain.gain.setValueAtTime(dbToGain(options.inputGainDb), now)
    this.inputAnalyser = ctx.createAnalyser()
    // 2048 campioni: bastano per una fondamentale fino a 70 Hz (autotune).
    this.inputAnalyser.fftSize = 2048
    this.analyserBuffer = new Float32Array(new ArrayBuffer(this.inputAnalyser.fftSize * 4))
    this.rawAnalyser = ctx.createAnalyser()
    this.rawAnalyser.fftSize = 1024

    // Anti-larsen: notch neutri finché un fischio non li richiama.
    this.notches = Array.from({ length: NOTCH_COUNT }, () => {
      const notch = ctx.createBiquadFilter()
      notch.type = 'peaking'
      notch.Q.value = NOTCH_Q
      notch.frequency.setValueAtTime(1_000, now)
      notch.gain.setValueAtTime(0, now)
      return notch
    })
    this.feedbackAnalyser = ctx.createAnalyser()
    this.feedbackAnalyser.fftSize = FEEDBACK_FFT_SIZE
    this.feedbackAnalyser.smoothingTimeConstant = 0
    this.feedbackSpectrum = new Float32Array(new ArrayBuffer(this.feedbackAnalyser.frequencyBinCount * 4))

    // PITCH (carattere «profonda»): ramo diretto e ramo spostato.
    this.pitchDirect = ctx.createGain()
    this.pitchDirect.gain.setValueAtTime(1, now)
    this.pitchShifted = ctx.createGain()
    this.pitchShifted.gain.setValueAtTime(0, now)
    const pitchIn = ctx.createGain()
    const pitchOut = ctx.createGain()
    const length = ctx.sampleRate
    const ramp = (offset: number) => {
      const b = ctx.createBuffer(1, length, ctx.sampleRate)
      const d = b.getChannelData(0)
      for (let i = 0; i < length; i += 1) d[i] = ((i / length + offset) % 1)
      return b
    }
    const fade = (offset: number) => {
      const b = ctx.createBuffer(1, length, ctx.sampleRate)
      const d = b.getChannelData(0)
      for (let i = 0; i < length; i += 1) d[i] = Math.sin(Math.PI * ((i / length + offset) % 1))
      return b
    }
    const pitchNodes: AudioNode[] = [pitchIn, pitchOut]
    this.pitchSources = []
    for (const offset of [0, 0.5]) {
      const delay = ctx.createDelay(1)
      delay.delayTime.setValueAtTime(0, now)
      const rampSource = ctx.createBufferSource()
      rampSource.buffer = ramp(offset)
      rampSource.loop = true
      const rampDepth = ctx.createGain()
      rampDepth.gain.setValueAtTime(PITCH_WINDOW_SEC, now)
      rampSource.connect(rampDepth)
      rampDepth.connect(delay.delayTime)
      const lineGain = ctx.createGain()
      lineGain.gain.setValueAtTime(0, now)
      const fadeSource = ctx.createBufferSource()
      fadeSource.buffer = fade(offset)
      fadeSource.loop = true
      fadeSource.connect(lineGain.gain)
      pitchIn.connect(delay)
      delay.connect(lineGain)
      lineGain.connect(pitchOut)
      this.pitchSources.push(rampSource, fadeSource)
      this.pitchDelays.push(delay)
      this.pitchDepths.push(rampDepth)
      pitchNodes.push(delay, rampDepth, lineGain)
    }
    for (const source of this.pitchSources) source.playbackRate.setValueAtTime(0, now)

    // DISTORSIONE (carattere «profonda»): tanh pilotato, in parallelo al secco.
    this.driveIn = ctx.createGain()
    this.driveIn.gain.setValueAtTime(1, now)
    const driveShaper = ctx.createWaveShaper()
    driveShaper.curve = createDriveCurve()
    driveShaper.oversample = '2x'
    this.driveGate = ctx.createGain()
    this.driveGate.gain.setValueAtTime(0, now)
    this.driveWet = ctx.createGain()
    this.driveWet.gain.setValueAtTime(0, now)
    this.driveDry = ctx.createGain()
    this.driveDry.gain.setValueAtTime(1, now)
    const driveOut = ctx.createGain()

    // CORPO: colorazione con filtri risonanti (non formant shifting reale).
    this.lowShelf = ctx.createBiquadFilter()
    this.lowShelf.type = 'lowshelf'
    this.lowShelf.frequency.value = 160
    this.chest = ctx.createBiquadFilter()
    this.chest.type = 'peaking'
    this.chest.frequency.value = 320
    this.chest.Q.value = 1
    this.presence = ctx.createBiquadFilter()
    this.presence.type = 'peaking'
    this.presence.frequency.value = 2_600
    this.presence.Q.value = 0.9
    this.air = ctx.createBiquadFilter()
    this.air.type = 'highshelf'
    this.air.frequency.value = 7_000
    for (const f of [this.lowShelf, this.chest, this.presence, this.air]) f.gain.setValueAtTime(0, now)

    // MATERIA: voce × portante, in parallelo alla voce secca.
    this.ringCarrier = ctx.createOscillator()
    this.ringCarrier.type = 'sine'
    this.ringCarrier.frequency.setValueAtTime(ringCarrierHz(0), now)
    this.ringMultiplier = ctx.createGain()
    this.ringMultiplier.gain.setValueAtTime(0, now)
    this.ringWet = ctx.createGain()
    this.ringWet.gain.setValueAtTime(0, now)

    // SPAZIO: due code miscelate a potenza costante → decay continuo.
    this.reverbSend = ctx.createGain()
    this.reverbSend.gain.setValueAtTime(0, now)
    const shortConvolver = ctx.createConvolver()
    shortConvolver.buffer = createImpulseResponse(ctx, SHORT_DECAY_SEC, 0x5eed1)
    const longConvolver = ctx.createConvolver()
    longConvolver.buffer = createImpulseResponse(ctx, LONG_DECAY_SEC, 0x5eed2)
    this.shortTail = ctx.createGain()
    this.shortTail.gain.setValueAtTime(1, now)
    this.longTail = ctx.createGain()
    this.longTail.gain.setValueAtTime(0, now)
    this.duck = ctx.createGain()
    this.duck.gain.setValueAtTime(1, now)

    const dry = ctx.createGain()
    dry.gain.value = 1
    const mix = ctx.createGain()
    // La voce pulita cede quando il metallo supera la quota approvata (25%):
    // sotto, la Metamorphosis resta identica.
    this.voiceDry = ctx.createGain()
    this.voiceDry.gain.setValueAtTime(1, now)
    const voiceBus = ctx.createGain()

    // FLANGER stereo con feedback.
    this.flangerLfo = ctx.createOscillator()
    this.flangerLfo.type = 'triangle'
    this.flangerLfo.frequency.setValueAtTime(0.2, now)
    this.flangerWet = ctx.createGain()
    this.flangerWet.gain.setValueAtTime(0, now)
    const flangerMerger = ctx.createChannelMerger(2)
    this.flangerFeedback = []
    const fxNodes: AudioNode[] = [this.voiceDry, voiceBus, this.flangerLfo, this.flangerWet, flangerMerger]
    for (const [channel, polarity] of [[0, 1], [1, -1]] as const) {
      const delay = ctx.createDelay(0.05)
      delay.delayTime.setValueAtTime(FLANGER_BASE_SEC, now)
      const depth = ctx.createGain()
      depth.gain.setValueAtTime(FLANGER_DEPTH_SEC * polarity, now)
      this.flangerLfo.connect(depth)
      depth.connect(delay.delayTime)
      const feedback = ctx.createGain()
      feedback.gain.setValueAtTime(0, now)
      voiceBus.connect(delay)
      delay.connect(feedback)
      feedback.connect(delay)
      delay.connect(flangerMerger, 0, channel)
      this.flangerFeedback.push(feedback)
      fxNodes.push(delay, depth, feedback)
    }
    flangerMerger.connect(this.flangerWet)

    // ECO ping-pong con ritorno, scura.
    this.echoWet = ctx.createGain()
    this.echoWet.gain.setValueAtTime(0, now)
    const echoLeft = ctx.createDelay(1)
    echoLeft.delayTime.setValueAtTime(ECHO_LEFT_SEC, now)
    const echoRight = ctx.createDelay(1)
    this.echoLeft = echoLeft
    this.echoRight = echoRight
    echoRight.delayTime.setValueAtTime(ECHO_RIGHT_SEC, now)
    const echoTone = ctx.createBiquadFilter()
    echoTone.type = 'lowpass'
    echoTone.frequency.value = 3_000
    const toRight = ctx.createGain()
    toRight.gain.setValueAtTime(0, now)
    const toLeft = ctx.createGain()
    toLeft.gain.setValueAtTime(0, now)
    this.echoFeedback = [toRight, toLeft]
    const echoMerger = ctx.createChannelMerger(2)
    voiceBus.connect(echoTone)
    echoTone.connect(echoLeft)
    echoLeft.connect(toRight)
    toRight.connect(echoRight)
    echoRight.connect(toLeft)
    toLeft.connect(echoLeft)
    echoLeft.connect(echoMerger, 0, 0)
    echoRight.connect(echoMerger, 0, 1)
    echoMerger.connect(this.echoWet)
    fxNodes.push(this.echoWet, echoLeft, echoRight, echoTone, toRight, toLeft, echoMerger)
    this.volume = ctx.createGain()
    this.volume.gain.setValueAtTime(options.outputVolume, now)
    const safety = ctx.createWaveShaper()
    safety.curve = createSafetyCurve()
    safety.oversample = 'none'
    this.gate = ctx.createGain()
    this.gate.gain.setValueAtTime(0, now)

    this.source.connect(this.inputGain)
    this.source.connect(this.rawAnalyser)
    this.inputGain.connect(this.inputAnalyser)
    let previous: AudioNode = this.inputGain
    for (const notch of this.notches) {
      previous.connect(notch)
      previous = notch
    }
    previous.connect(this.feedbackAnalyser)
    previous.connect(this.pitchDirect)
    previous.connect(pitchIn)
    pitchOut.connect(this.pitchShifted)
    this.pitchDirect.connect(this.driveDry)
    this.pitchShifted.connect(this.driveDry)
    this.pitchDirect.connect(this.driveIn)
    this.pitchShifted.connect(this.driveIn)
    this.driveIn.connect(driveShaper)
    driveShaper.connect(this.driveGate)
    this.driveGate.connect(this.driveWet)
    this.driveDry.connect(driveOut)
    this.driveWet.connect(driveOut)
    driveOut.connect(this.lowShelf)
    this.lowShelf.connect(this.chest)
    this.chest.connect(this.presence)
    this.presence.connect(this.air)
    this.air.connect(dry)
    dry.connect(this.voiceDry)
    this.voiceDry.connect(voiceBus)
    voiceBus.connect(mix)
    this.flangerWet.connect(mix)
    // L'eco riemerge nelle pause, come il riverbero.
    this.echoWet.connect(this.duck)
    this.air.connect(this.ringMultiplier)
    this.ringCarrier.connect(this.ringMultiplier.gain)
    this.ringMultiplier.connect(this.ringWet)
    this.ringWet.connect(voiceBus)
    this.air.connect(this.reverbSend)
    this.reverbSend.connect(shortConvolver)
    this.reverbSend.connect(longConvolver)
    shortConvolver.connect(this.shortTail)
    longConvolver.connect(this.longTail)
    this.shortTail.connect(this.duck)
    this.longTail.connect(this.duck)
    this.duck.connect(mix)
    // RADIO: secco e banda stretta in dissolvenza; statica e bip dentro la banda.
    this.radioDry = ctx.createGain()
    this.radioDry.gain.setValueAtTime(1, now)
    this.radioWet = ctx.createGain()
    this.radioWet.gain.setValueAtTime(0, now)
    const radioHigh = ctx.createBiquadFilter()
    radioHigh.type = 'highpass'
    radioHigh.frequency.value = RADIO_LOW_HZ
    radioHigh.Q.value = 0.9
    const radioLow = ctx.createBiquadFilter()
    radioLow.type = 'lowpass'
    radioLow.frequency.value = RADIO_HIGH_HZ
    radioLow.Q.value = 1.2
    const radioPresence = ctx.createBiquadFilter()
    radioPresence.type = 'peaking'
    radioPresence.frequency.value = 1_800
    radioPresence.Q.value = 0.8
    radioPresence.gain.value = 5
    const radioCrunch = ctx.createWaveShaper()
    radioCrunch.curve = createDriveCurve()
    radioCrunch.oversample = 'none'
    const radioCrunchIn = ctx.createGain()
    radioCrunchIn.gain.value = 1.6
    const radioCrunchOut = ctx.createGain()
    radioCrunchOut.gain.value = 0.7
    const noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const noise = noiseBuffer.getChannelData(0)
    let seed = 0x5eed3
    for (let i = 0; i < noise.length; i += 1) {
      seed = (seed * 1664525 + 1013904223) >>> 0
      // Statica con crepitii: rumore bianco e rari picchi.
      const white = (seed / 4294967296) * 2 - 1
      noise[i] = white * 0.6 + (Math.abs(white) > 0.995 ? Math.sign(white) * 0.9 : 0)
    }
    this.staticSource = ctx.createBufferSource()
    this.staticSource.buffer = noiseBuffer
    this.staticSource.loop = true
    this.staticGate = ctx.createGain()
    this.staticGate.gain.setValueAtTime(0, now)
    this.quindar = ctx.createOscillator()
    this.quindar.type = 'sine'
    this.quindar.frequency.setValueAtTime(QUINDAR_OPEN_HZ, now)
    this.quindarGain = ctx.createGain()
    this.quindarGain.gain.setValueAtTime(0, now)

    mix.connect(this.radioDry)
    mix.connect(radioHigh)
    this.staticSource.connect(this.staticGate)
    this.staticGate.connect(radioHigh)
    radioHigh.connect(radioLow)
    radioLow.connect(radioPresence)
    radioPresence.connect(radioCrunchIn)
    radioCrunchIn.connect(radioCrunch)
    radioCrunch.connect(radioCrunchOut)
    radioCrunchOut.connect(this.radioWet)
    this.quindar.connect(this.quindarGain)
    this.quindarGain.connect(this.radioWet)
    this.radioDry.connect(this.volume)
    this.radioWet.connect(this.volume)
    const radioNodes: AudioNode[] = [
      this.radioDry, this.radioWet, radioHigh, radioLow, radioPresence, radioCrunchIn, radioCrunch,
      radioCrunchOut, this.staticSource, this.staticGate, this.quindar, this.quindarGain,
    ]
    this.volume.connect(safety)
    safety.connect(this.gate)
    this.gate.connect(ctx.destination)

    this.allNodes = [
      this.source, this.rawAnalyser, this.inputGain, this.inputAnalyser, ...this.notches, this.feedbackAnalyser, this.lowShelf, this.chest, this.presence,
      this.air, this.ringCarrier, this.ringMultiplier, this.ringWet, this.reverbSend,
      shortConvolver, longConvolver, this.shortTail, this.longTail, this.duck, dry, mix,
      this.volume, safety, this.gate, ...pitchNodes, ...this.pitchSources, this.pitchDirect,
      ...fxNodes, ...radioNodes, this.pitchShifted, this.driveIn, driveShaper, this.driveGate, this.driveWet, this.driveDry, driveOut,
    ]

    this.ringCarrier.start(now)
    for (const source of this.pitchSources) source.start(now)
    this.flangerLfo.start(now)
    this.staticSource.start(now)
    this.quindar.start(now)
    this.gate.gain.setTargetAtTime(1, now + 0.02, GATE_ON_TAU_SEC)

    this.onTrackEnded = () => {
      if (!this.stopped) onEnded()
    }
    for (const track of stream.getAudioTracks()) track.addEventListener('ended', this.onTrackEnded)
  }

  /**
   * Apre il microfono scelto e costruisce la catena. Nessun ripiego su un
   * altro microfono (nota §3): se il dispositivo non c'è, l'avvio fallisce.
   */
  static async start(options: BrainVoiceEngineOptions, onEnded: () => void): Promise<BrainVoiceEngine> {
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        deviceId: { exact: options.inputDeviceId },
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        channelCount: 1,
      },
    })
    let ctx: SinkCapableContext | null = null
    try {
      ctx = new AudioContext({ latencyHint: 'interactive' }) as SinkCapableContext
      if (options.outputDeviceId && ctx.setSinkId) await ctx.setSinkId(options.outputDeviceId)
      await ctx.resume()
      return new BrainVoiceEngine(ctx, stream, options, onEnded)
    } catch (error) {
      stream.getTracks().forEach((track) => track.stop())
      void ctx?.close().catch(() => undefined)
      throw error
    }
  }

  /** Stima software della latenza (ingresso + contesto + uscita), in ms. */
  latencyEstimateMs(): number {
    const settings = this.stream.getAudioTracks()[0]?.getSettings() as MediaTrackSettings & { latency?: number }
    const input = typeof settings?.latency === 'number' ? settings.latency : 0
    const base = this.ctx.baseLatency || 0
    const output = this.ctx.outputLatency || 0
    return (input + base + output) * 1000
  }

  setInputGainDb(db: number): void {
    this.inputGain.gain.setTargetAtTime(dbToGain(db), this.ctx.currentTime, PARAM_TAU_SEC)
  }

  setOutputVolume(volume: number): void {
    this.volume.gain.setTargetAtTime(Math.max(0, Math.min(1, volume)), this.ctx.currentTime, PARAM_TAU_SEC)
  }

  /** Cambio d'uscita sotto attenuazione, per non produrre scatti. */
  async setOutputDevice(deviceId: string | null): Promise<void> {
    if (!this.ctx.setSinkId || this.stopped) return
    const now = this.ctx.currentTime
    this.gate.gain.setTargetAtTime(0, now, GATE_OFF_TAU_SEC / 2)
    await new Promise((resolve) => window.setTimeout(resolve, 180))
    await this.ctx.setSinkId(deviceId ?? '')
    if (!this.stopped) this.gate.gain.setTargetAtTime(1, this.ctx.currentTime, GATE_ON_TAU_SEC)
  }

  /**
   * Applica la forma già levigata dalla grammatica e, nel carattere
   * «aliena», il ritmo (nota, kick, velocità agganciate al tempo).
   */
  applyShape(shape: BrainVoiceShape, rhythm: BrainVoiceRhythmMod = NEUTRAL_RHYTHM_MOD): void {
    if (this.stopped) return
    const now = this.ctx.currentTime
    const kick = Math.max(0, Math.min(1, rhythm.kick))
    const corpo = corpoFilterGains(shape.formantSemitones)
    this.lowShelf.gain.setTargetAtTime(corpo.lowShelfDb, now, PARAM_TAU_SEC)
    this.chest.gain.setTargetAtTime(corpo.chestDb, now, PARAM_TAU_SEC)
    this.presence.gain.setTargetAtTime(corpo.presenceDb, now, PARAM_TAU_SEC)
    this.air.gain.setTargetAtTime(corpo.airDb, now, PARAM_TAU_SEC)
    // TONO: il kick illumina il metallo, con attacco rapido.
    this.ringWet.gain.setTargetAtTime(Math.min(0.95, shape.ringWet + 0.15 * kick), now, kick > 0 ? 0.01 : PARAM_TAU_SEC)
    this.ringCarrier.frequency.setTargetAtTime(
      Math.max(20, shape.carrierHz + 220 * kick),
      now,
      kick > 0 ? 0.01 : PARAM_TAU_SEC,
    )
    this.reverbSend.gain.setTargetAtTime(shape.reverbWet, now, PARAM_TAU_SEC)
    const x = Math.max(
      0,
      Math.min(1, (shape.reverbDecaySec - SHORT_DECAY_SEC) / (LONG_DECAY_SEC - SHORT_DECAY_SEC)),
    )
    this.shortTail.gain.setTargetAtTime(Math.cos((x * Math.PI) / 2), now, PARAM_TAU_SEC)
    this.longTail.gain.setTargetAtTime(Math.sin((x * Math.PI) / 2), now, PARAM_TAU_SEC)

    // PITCH: periodo del ritardo = finestra / |1 − rapporto|. In giù il
    // ritardo cresce (0 → finestra), in su cala (finestra → 0).
    // AUTOTUNE: la voce dimentica la propria intonazione e va sulla nota
    // bersaglio. Senza nota stimata (consonanti, pause) tiene l'ultima.
    this.tuneActive = rhythm.tuneHz !== null && rhythm.tuneAmount > 0
    let tune = 0
    if (this.tuneActive && rhythm.tuneHz !== null) {
      if (this.voiceHz !== null) this.heldTuneSemitones = tuneSemitones(this.voiceHz, rhythm.tuneHz)
      tune = this.heldTuneSemitones * rhythm.tuneAmount
    } else {
      this.heldTuneSemitones = 0
    }
    const semitones = Math.max(-12, Math.min(12, shape.pitchSemitones + rhythm.pitchOffset + tune))
    const ratio = Math.pow(2, semitones / 12)
    const up = semitones > 0
    if (up !== this.pitchUp) {
      this.pitchUp = up
      for (const delay of this.pitchDelays) delay.delayTime.setValueAtTime(up ? PITCH_WINDOW_SEC : 0, now)
      for (const depth of this.pitchDepths) depth.gain.setValueAtTime(up ? -PITCH_WINDOW_SEC : PITCH_WINDOW_SEC, now)
    }
    const rate = Math.abs(1 - ratio) / PITCH_WINDOW_SEC
    // Sul ritmo la nota scatta (portamento breve); altrimenti scivola.
    const pitchTau = this.tuneActive ? 0.012 : rhythm.flangerRateHz !== null ? 0.02 : PARAM_TAU_SEC
    for (const source of this.pitchSources) source.playbackRate.setTargetAtTime(rate, now, pitchTau)
    const blend = Math.min(1, Math.abs(semitones) / PITCH_BLEND_SEMITONES)
    this.pitchDirect.gain.setTargetAtTime(Math.cos((blend * Math.PI) / 2), now, PARAM_TAU_SEC)
    this.pitchShifted.gain.setTargetAtTime(Math.sin((blend * Math.PI) / 2), now, PARAM_TAU_SEC)

    // ROBOTICA: oltre il 25% di metallo la voce pulita cede.
    this.voiceDry.gain.setTargetAtTime(
      Math.max(0.12, 1 - Math.max(0, shape.ringWet - 0.25) * 1.35),
      now,
      PARAM_TAU_SEC,
    )
    // FLANGER: quota, ritorno e velocità crescono insieme.
    const flanger = Math.max(0, Math.min(1, shape.flanger))
    for (const fb of this.flangerFeedback) fb.gain.setTargetAtTime(FLANGER_FEEDBACK_MAX * flanger, now, PARAM_TAU_SEC)
    // VELOCITÀ: col ritmo il flanger gira a tempo, altrimenti libero.
    this.flangerLfo.frequency.setTargetAtTime(
      rhythm.flangerRateHz ?? 0.12 + 0.4 * flanger,
      now,
      0.3,
    )
    this.flangerWet.gain.setTargetAtTime(Math.min(1, 0.9 * flanger + 0.25 * kick), now, kick > 0 ? 0.01 : PARAM_TAU_SEC)
    // ECO: quota e ritorno; col ritmo i tempi seguono il battito (il cambio
    // di tempo si sente come uno stiramento, voluto).
    const echo = Math.max(0, Math.min(1, shape.echo))
    this.echoWet.gain.setTargetAtTime(0.7 * echo, now, PARAM_TAU_SEC)
    this.echoLeft.delayTime.setTargetAtTime(rhythm.echoLeftSec ?? ECHO_LEFT_SEC, now, 0.3)
    this.echoRight.delayTime.setTargetAtTime(rhythm.echoRightSec ?? ECHO_RIGHT_SEC, now, 0.3)
    for (const fb of this.echoFeedback) fb.gain.setTargetAtTime(ECHO_FEEDBACK_MAX * echo, now, PARAM_TAU_SEC)

    // RADIO: dissolvenza fra voce piena e banda stretta.
    const radio = Math.max(0, Math.min(1, shape.radio))
    this.radioAmount = radio
    this.radioDry.gain.setTargetAtTime(Math.cos((radio * Math.PI) / 2), now, PARAM_TAU_SEC)
    this.radioWet.gain.setTargetAtTime(Math.sin((radio * Math.PI) / 2), now, PARAM_TAU_SEC)

    // DISTORSIONE: più spinta, più quota saturata; il secco cede.
    const drive = Math.max(0, Math.min(1, shape.drive))
    this.driveAmount = drive
    this.driveIn.gain.setTargetAtTime(1 + (DRIVE_MAX_GAIN - 1) * drive, now, PARAM_TAU_SEC)
    const wet = Math.min(1, drive * 1.4)
    this.driveWet.gain.setTargetAtTime(wet * (0.55 - 0.2 * drive), now, PARAM_TAU_SEC)
    this.driveDry.gain.setTargetAtTime(1 - wet * 0.85, now, PARAM_TAU_SEC)
  }

  /** Livello d'ingresso e ducking del riverbero: chiamato a ~30 Hz. */
  tick(): BrainVoiceMeterReading {
    if (this.stopped) return { peak: 0, rms: 0, rawPeak: 0 }
    this.rawAnalyser.getFloatTimeDomainData(this.analyserBuffer)
    let rawPeak = 0
    for (let i = 0; i < this.analyserBuffer.length; i += 1) {
      const a = Math.abs(this.analyserBuffer[i])
      if (a > rawPeak) rawPeak = a
    }
    this.inputAnalyser.getFloatTimeDomainData(this.analyserBuffer)
    let peak = 0
    let sum = 0
    for (let i = 0; i < this.analyserBuffer.length; i += 1) {
      const v = this.analyserBuffer[i]
      const a = Math.abs(v)
      if (a > peak) peak = a
      sum += v * v
    }
    const rms = Math.sqrt(sum / this.analyserBuffer.length)
    this.voiceHz = this.tuneActive ? detectPitchHz(this.analyserBuffer, this.ctx.sampleRate) : null
    this.suppressFeedback()
    this.updateRadioTransmission(rms)
    // La distorsione suona solo sulla voce: nelle pause tace.
    this.driveGate.gain.setTargetAtTime(
      this.driveAmount > 0 && rms > DRIVE_GATE_RMS ? 1 : 0,
      this.ctx.currentTime,
      rms > DRIVE_GATE_RMS ? 0.005 : 0.12,
    )
    const speaking = rms > DUCK_VOICE_RMS
    this.duck.gain.setTargetAtTime(
      speaking ? DUCK_LEVEL : 1,
      this.ctx.currentTime,
      speaking ? DUCK_ATTACK_TAU_SEC : DUCK_RELEASE_TAU_SEC,
    )
    return { peak, rms, rawPeak }
  }

  /**
   * Anti-larsen: un picco stretto che resta fermo riceve un notch. Il
   * rilevatore guarda il segnale già filtrato, così un fischio tagliato non
   * viene riconosciuto di nuovo e il notch successivo va al prossimo.
   */
  private suppressFeedback(): void {
    const nowMs = performance.now()
    const deltaMs = this.lastTickAt === 0 ? 0 : Math.min(250, nowMs - this.lastTickAt)
    this.lastTickAt = nowMs
    this.feedbackAnalyser.getFloatFrequencyData(this.feedbackSpectrum)
    const sr = this.ctx.sampleRate
    const candidate = findFeedbackCandidate(this.feedbackSpectrum, sr, FEEDBACK_FFT_SIZE)
    const result = advanceFeedbackDetector(this.feedbackState, candidate, deltaMs, sr, FEEDBACK_FFT_SIZE)
    this.feedbackState = result.state
    if (result.notchHz === null) return
    const notch = this.notches[this.nextNotch]
    this.nextNotch = (this.nextNotch + 1) % NOTCH_COUNT
    const t = this.ctx.currentTime
    notch.frequency.setValueAtTime(result.notchHz, t)
    notch.gain.setTargetAtTime(NOTCH_GAIN_DB, t, 0.01)
    this.notchedHz.push(Math.round(result.notchHz))
    if (this.notchedHz.length > NOTCH_COUNT) this.notchedHz.shift()
  }

  /**
   * Trasmissione: si apre quando il performer comincia a parlare (bip di
   * apertura), resta aperta con la statica mentre parla, si chiude dopo una
   * pausa (bip di chiusura). Senza voce nulla suona.
   */
  private updateRadioTransmission(rms: number): void {
    const nowMs = performance.now()
    const t = this.ctx.currentTime
    const speaking = rms > RADIO_SPEECH_RMS
    if (speaking) this.lastSpeechAt = nowMs
    const radioOn = this.radioAmount > 0.5
    if (!this.transmitting && speaking && radioOn) {
      this.transmitting = true
      this.beep(QUINDAR_OPEN_HZ, t)
    } else if (this.transmitting && (!radioOn || nowMs - this.lastSpeechAt > RADIO_CLOSE_MS)) {
      this.transmitting = false
      if (radioOn) this.beep(QUINDAR_CLOSE_HZ, t)
    }
    this.staticGate.gain.setTargetAtTime(
      this.transmitting ? RADIO_STATIC_LEVEL * this.radioAmount : 0,
      t,
      this.transmitting ? 0.02 : 0.08,
    )
  }

  private beep(hz: number, t: number): void {
    this.quindar.frequency.setValueAtTime(hz, t)
    this.quindarGain.gain.setValueAtTime(0, t)
    this.quindarGain.gain.linearRampToValueAtTime(QUINDAR_LEVEL, t + 0.008)
    this.quindarGain.gain.setValueAtTime(QUINDAR_LEVEL, t + QUINDAR_SEC - 0.01)
    this.quindarGain.gain.linearRampToValueAtTime(0, t + QUINDAR_SEC)
  }

  /** Attenuazione breve (code comprese), poi rilascio del microfono. */
  async stop(): Promise<void> {
    if (this.stopped) return
    this.stopped = true
    try {
      // Nessun cancelScheduledValues: riporterebbe il gain a un valore
      // precedente con uno scalino. Il nuovo evento prende il posto dei vecchi.
      this.gate.gain.setTargetAtTime(0, this.ctx.currentTime, GATE_OFF_TAU_SEC)
      await new Promise((resolve) => window.setTimeout(resolve, GATE_OFF_WAIT_MS))
    } finally {
      for (const track of this.stream.getAudioTracks()) {
        track.removeEventListener('ended', this.onTrackEnded)
      }
      this.stream.getTracks().forEach((track) => track.stop())
      for (const source of [this.ringCarrier, this.flangerLfo, this.staticSource, this.quindar, ...this.pitchSources]) {
        try {
          source.stop()
        } catch {
          /* già fermo */
        }
      }
      for (const node of this.allNodes) {
        try {
          node.disconnect()
        } catch {
          /* già scollegato */
        }
      }
      await this.ctx.close().catch(() => undefined)
    }
  }
}
