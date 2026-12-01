// BRAIN VOICE (PIANO-072): stato della voce nella Control Window.
//
// - ON/OFF solo manuale, OFF all'avvio (lo stato acceso non si salva).
// - Lo stato percettivo arriva dall'Output in sola lettura; se manca da oltre
//   2 s la voce lo tratta come silenzio musicale.
// - La forma evolve sempre (pura matematica, nessun suono): all'accensione e
//   quando il performer riprende a parlare la voce ha già la natura raggiunta.
// - Disconnessione del microfono → OFF e messaggio, nessun altro microfono.

import { useCallback, useEffect, useRef, useState } from 'react'
import type {
  AppSettings,
  BrainVoicePerceptionPayload,
  BrainVoiceRhythmPayload,
  ControlApi,
} from '@shared/types'
import {
  advanceVoiceGrammar,
  applyVoiceIntensity,
  createInitialVoiceGrammarState,
  type BrainVoiceShape,
} from './brainVoiceGrammar'
import { BrainVoiceEngine } from './brainVoiceEngine'
import { voiceRhythmMod } from './brainVoiceRhythm'

export type BrainVoiceStatus = 'off' | 'starting' | 'live' | 'stopping' | 'error' | 'disconnected'

export type BrainVoiceView = {
  status: BrainVoiceStatus
  message: string | null
  /** Picco d'ingresso dopo il gain, 0…1. */
  level: number
  /** Dove clippa: nel microfono (prima dell'app) o dopo il gain dell'app. */
  clipping: 'mic' | 'gain' | null
  /** Frequenze tagliate dall'anti-larsen. */
  notchedHz: number[]
  perception: BrainVoicePerceptionPayload | null
  shape: BrainVoiceShape
  latencyMs: number | null
  /** Nota bersaglio dell'autotune in Hz (carattere «aliena»), `null` senza. */
  tuneHz: number | null
  /** Il ritmo è agganciato (nota a tempo, velocità a tempo). */
  rhythmLocked: boolean
}

const TICK_MS = 20
const RHYTHM_STALE_MS = 500
const VIEW_MS = 100
const PERCEPTION_STALE_MS = 2_000
const CLIP_PEAK = 0.99
const CLIP_HOLD_MS = 1_200

function voiceErrorMessage(error: unknown): string {
  if (error instanceof DOMException) {
    if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
      return 'Permesso microfono negato. Abilitalo nelle impostazioni macOS.'
    }
    if (error.name === 'NotFoundError' || error.name === 'OverconstrainedError') {
      return 'Microfono non disponibile. Selezionalo di nuovo.'
    }
    if (error.name === 'NotReadableError') {
      return 'Microfono occupato da un altro programma.'
    }
  }
  return error instanceof Error ? error.message : 'Impossibile avviare BRAIN VOICE'
}

export function useBrainVoice(settings: AppSettings, api: ControlApi | undefined) {
  const [view, setView] = useState<BrainVoiceView>(() => ({
    status: 'off',
    message: null,
    level: 0,
    clipping: null,
    notchedHz: [],
    perception: null,
    shape: applyVoiceIntensity(createInitialVoiceGrammarState().shape, settings.voiceIntensity),
    latencyMs: null,
    tuneHz: null,
    rhythmLocked: false,
  }))

  const engineRef = useRef<BrainVoiceEngine | null>(null)
  const statusRef = useRef<BrainVoiceStatus>('off')
  const perceptionRef = useRef<{ payload: BrainVoicePerceptionPayload; at: number } | null>(null)
  const grammarRef = useRef(createInitialVoiceGrammarState())
  const rhythmRef = useRef<{ payload: BrainVoiceRhythmPayload; at: number } | null>(null)
  const settingsRef = useRef(settings)
  settingsRef.current = settings
  const meterRef = useRef({ level: 0, clipUntil: 0, clipWhere: 'gain' as 'mic' | 'gain' })

  const setStatus = useCallback((status: BrainVoiceStatus, message: string | null) => {
    statusRef.current = status
    setView((v) => ({ ...v, status, message }))
  }, [])

  // Stato percettivo dall'Output (sola lettura).
  useEffect(() => {
    if (!api?.onBioPerception) return
    return api.onBioPerception((payload) => {
      perceptionRef.current = { payload, at: performance.now() }
    })
  }, [api])

  // Ritmo già proiettato dall'Output (sola lettura).
  useEffect(() => {
    if (!api?.onVoiceRhythm) return
    return api.onVoiceRhythm((payload) => {
      rhythmRef.current = { payload, at: performance.now() }
    })
  }, [api])

  const stopEngine = useCallback(async (finalStatus: BrainVoiceStatus, message: string | null) => {
    const engine = engineRef.current
    engineRef.current = null
    if (engine) {
      setStatus('stopping', null)
      await engine.stop().catch(() => undefined)
    }
    meterRef.current = { level: 0, clipUntil: 0, clipWhere: 'gain' }
    setView((v) => ({ ...v, level: 0, clipping: null, latencyMs: null }))
    setStatus(finalStatus, message)
  }, [setStatus])

  const startEngine = useCallback(async () => {
    const s = settingsRef.current
    if (!s.voiceInputDeviceId) {
      setStatus('error', 'Seleziona il microfono di BRAIN VOICE')
      return
    }
    setStatus('starting', null)
    try {
      const engine = await BrainVoiceEngine.start(
        {
          inputDeviceId: s.voiceInputDeviceId,
          outputDeviceId: s.voiceOutputDeviceId,
          inputGainDb: s.voiceInputGainDb,
          outputVolume: s.voiceOutputVolume,
        },
        () => {
          void stopEngine('disconnected', 'Microfono disconnesso: BRAIN VOICE spenta')
        },
      )
      // Spenta mentre si apriva il microfono: rilascia subito.
      if (statusRef.current !== 'starting') {
        await engine.stop()
        return
      }
      engineRef.current = engine
      setView((v) => ({ ...v, latencyMs: engine.latencyEstimateMs() }))
      setStatus('live', null)
    } catch (error) {
      setStatus('error', voiceErrorMessage(error))
    }
  }, [setStatus, stopEngine])

  const toggle = useCallback(() => {
    const status = statusRef.current
    if (status === 'live') void stopEngine('off', null)
    else if (status === 'starting') setStatus('off', null)
    else if (status !== 'stopping') void startEngine()
  }, [setStatus, startEngine, stopEngine])

  // Cambio di microfono a voce accesa: si spegne con attenuazione e riparte
  // sul microfono scelto dal performer.
  useEffect(() => {
    const engine = engineRef.current
    if (!engine || statusRef.current !== 'live') return
    if (engine.inputDeviceId === settings.voiceInputDeviceId) return
    void (async () => {
      await stopEngine('off', null)
      if (settingsRef.current.voiceInputDeviceId) await startEngine()
    })()
  }, [settings.voiceInputDeviceId, startEngine, stopEngine])

  useEffect(() => {
    engineRef.current?.setInputGainDb(settings.voiceInputGainDb)
  }, [settings.voiceInputGainDb])

  useEffect(() => {
    engineRef.current?.setOutputVolume(settings.voiceOutputVolume)
  }, [settings.voiceOutputVolume])

  useEffect(() => {
    const engine = engineRef.current
    if (!engine) return
    engine.setOutputDevice(settings.voiceOutputDeviceId).catch((error: unknown) => {
      void stopEngine('error', `Uscita voce non disponibile: ${voiceErrorMessage(error)}`)
    })
  }, [settings.voiceOutputDeviceId, stopEngine])

  // Disconnessione segnalata da devicechange anche se la traccia non chiude.
  useEffect(() => {
    const onDeviceChange = async () => {
      const engine = engineRef.current
      if (!engine) return
      try {
        const devices = await navigator.mediaDevices.enumerateDevices()
        const present = devices.some((d) => d.kind === 'audioinput' && d.deviceId === engine.inputDeviceId)
        if (!present && engineRef.current === engine) {
          void stopEngine('disconnected', 'Microfono disconnesso: BRAIN VOICE spenta')
        }
      } catch {
        /* l'elenco non è leggibile: decide l'evento `ended` della traccia */
      }
    }
    navigator.mediaDevices.addEventListener('devicechange', onDeviceChange)
    return () => navigator.mediaDevices.removeEventListener('devicechange', onDeviceChange)
  }, [stopEngine])

  // Ciclo della voce: grammatica, forma, livello, ducking.
  useEffect(() => {
    let last = performance.now()
    let lastView = 0
    const id = window.setInterval(() => {
      const now = performance.now()
      const deltaMs = Math.min(250, Math.max(1, now - last))
      last = now
      const received = perceptionRef.current
      const perception = received && now - received.at < PERCEPTION_STALE_MS ? received.payload : null
      try {
        grammarRef.current = advanceVoiceGrammar(
          grammarRef.current,
          perception,
          deltaMs,
          settingsRef.current.voiceCharacter,
        )
        const shape = applyVoiceIntensity(grammarRef.current.shape, settingsRef.current.voiceIntensity)
        const rhythmReceived = rhythmRef.current
        const rhythm = rhythmReceived && now - rhythmReceived.at < RHYTHM_STALE_MS ? rhythmReceived.payload : null
        const mod = voiceRhythmMod(
          settingsRef.current.voiceCharacter,
          perception?.regime ?? null,
          rhythm,
          settingsRef.current.voiceIntensity,
        )
        const engine = engineRef.current
        if (engine) {
          engine.applyShape(shape, mod)
          const reading = engine.tick()
          const meter = meterRef.current
          meter.level = Math.max(reading.peak, meter.level * 0.85)
          if (reading.rawPeak >= CLIP_PEAK) {
            meter.clipUntil = now + CLIP_HOLD_MS
            meter.clipWhere = 'mic'
          } else if (reading.peak >= CLIP_PEAK) {
            // Un clip del microfono ancora acceso ha la precedenza.
            if (now >= meter.clipUntil || meter.clipWhere !== 'mic') meter.clipWhere = 'gain'
            meter.clipUntil = now + CLIP_HOLD_MS
          }
        }
        if (now - lastView >= VIEW_MS) {
          lastView = now
          const meter = meterRef.current
          setView((v) => ({
            ...v,
            perception,
            shape,
            tuneHz: mod.tuneHz,
            rhythmLocked: mod.flangerRateHz !== null,
            level: engine ? meter.level : 0,
            clipping: engine && now < meter.clipUntil ? meter.clipWhere : null,
            notchedHz: engine ? [...engine.notchedHz] : v.notchedHz,
          }))
        }
      } catch (error) {
        // Un guasto della voce non deve toccare Brain né la musica.
        if (engineRef.current) void stopEngine('error', voiceErrorMessage(error))
      }
    }, TICK_MS)
    return () => window.clearInterval(id)
  }, [stopEngine])

  // Chiusura della Control Window: rilascia il microfono.
  useEffect(() => () => {
    void engineRef.current?.stop()
    engineRef.current = null
  }, [])

  return { view, toggle }
}
