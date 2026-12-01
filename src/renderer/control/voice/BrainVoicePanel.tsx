// BRAIN VOICE (PIANO-072): pannello del performer. Il performer governa
// attivazione, sorgente e livelli; la metamorfosi la governa Brain. Nessun
// parametro DSP manuale oltre a VOICE INTENSITY (nota del Vicario §8).

import { useCallback, useEffect, useState } from 'react'
import type { AppSettings } from '@shared/types'
import type { BrainVoiceStatus, BrainVoiceView } from './useBrainVoice'

type DeviceOption = { deviceId: string; label: string }

interface Props {
  settings: AppSettings
  onChange: (patch: Partial<AppSettings>) => void
  view: BrainVoiceView
  onToggle: () => void
}

const STATUS_LABEL: Record<BrainVoiceStatus, string> = {
  off: 'Spenta',
  starting: 'Apertura microfono…',
  live: 'In ascolto',
  stopping: 'Spegnimento…',
  error: 'Errore',
  disconnected: 'Microfono disconnesso',
}

const REGIME_LABEL: Record<string, string> = {
  unresolved: 'non ancora assestato',
  pressurized: 'Pressurizzazione',
  decompression: 'Decompressione',
  'respiro-alto': 'Respiro Alto',
  'respiro-profondo': 'Respiro Profondo',
}

const NOTE_NAMES = ['Do', 'Do♯', 'Re', 'Re♯', 'Mi', 'Fa', 'Fa♯', 'Sol', 'Sol♯', 'La', 'La♯', 'Si']

function noteName(hz: number): string {
  const midi = Math.round(69 + 12 * Math.log2(hz / 440))
  return `${NOTE_NAMES[((midi % 12) + 12) % 12]}${Math.floor(midi / 12) - 2}`
}

function useAudioDevices() {
  const [inputs, setInputs] = useState<DeviceOption[]>([])
  const [outputs, setOutputs] = useState<DeviceOption[]>([])
  const [error, setError] = useState<string | null>(null)
  const refresh = useCallback(async () => {
    try {
      const list = await navigator.mediaDevices.enumerateDevices()
      const map = (kind: MediaDeviceKind, prefix: string) =>
        list
          .filter((d) => d.kind === kind && d.deviceId !== 'default' && d.deviceId !== 'communications')
          .map((d) => ({ deviceId: d.deviceId, label: d.label || `${prefix} ${d.deviceId.slice(0, 6)}…` }))
      setInputs(map('audioinput', 'Microfono'))
      setOutputs(map('audiooutput', 'Uscita'))
      setError(null)
    } catch {
      setError('Impossibile leggere i dispositivi audio')
    }
  }, [])
  useEffect(() => {
    void refresh()
    navigator.mediaDevices.addEventListener('devicechange', refresh)
    return () => navigator.mediaDevices.removeEventListener('devicechange', refresh)
  }, [refresh])
  return { inputs, outputs, error, refresh }
}

export function BrainVoicePanel({ settings, onChange, view, onToggle }: Props) {
  const devices = useAudioDevices()
  const on = view.status === 'live' || view.status === 'starting'
  const busy = view.status === 'stopping'
  const selectedMissing =
    settings.voiceInputDeviceId !== null &&
    devices.inputs.length > 0 &&
    !devices.inputs.some((d) => d.deviceId === settings.voiceInputDeviceId)
  const perception = view.perception
  const perceptionText = !perception
    ? 'non disponibile (uscita chiusa?) — la voce torna alla sua identità di base'
    : !perception.musicPresent
      ? 'silenzio musicale — la voce torna alla sua identità di base'
      : `${REGIME_LABEL[perception.regime] ?? perception.regime} · pressione ${perception.perceptualPressure.toFixed(2)}`

  return (
    <section className="panel">
      <h2>BRAIN VOICE — Metamorphosis</h2>
      <div className="toolbar">
        <button
          type="button"
          className={on ? 'danger' : undefined}
          onClick={onToggle}
          disabled={busy || (!on && !settings.voiceInputDeviceId)}
          title="Accende o spegne la voce trasformata. Solo manuale; all'avvio è spenta."
        >
          {on ? 'BRAIN VOICE — ON' : 'BRAIN VOICE — OFF'}
        </button>
        <span className="mono">
          Stato: {STATUS_LABEL[view.status]}
          {view.status === 'live' && view.latencyMs !== null
            ? ` · latenza stimata (software) ${view.latencyMs.toFixed(1)} ms`
            : ''}
        </span>
      </div>
      {view.message ? <p className="error">{view.message}</p> : null}

      <div className="grid">
        <label className="field">
          <span>Microfono della voce</span>
          <select
            value={settings.voiceInputDeviceId ?? ''}
            onChange={(e) => onChange({ voiceInputDeviceId: e.target.value || null })}
            disabled={busy}
          >
            <option value="">— Seleziona —</option>
            {selectedMissing ? (
              <option value={settings.voiceInputDeviceId ?? ''}>(non collegato)</option>
            ) : null}
            {devices.inputs.map((d) => (
              <option key={d.deviceId} value={d.deviceId}>
                {d.label}
              </option>
            ))}
          </select>
          <p className="hint">Indipendente dall&apos;ingresso dell&apos;analisi musicale.</p>
        </label>
        <label className="field">
          <span>Uscita della voce</span>
          <select
            value={settings.voiceOutputDeviceId ?? ''}
            onChange={(e) => onChange({ voiceOutputDeviceId: e.target.value || null })}
            disabled={busy}
          >
            <option value="">Uscita di sistema</option>
            {devices.outputs.map((d) => (
              <option key={d.deviceId} value={d.deviceId}>
                {d.label}
              </option>
            ))}
          </select>
          <p className="hint">
            La voce non deve rientrare nell&apos;ingresso dell&apos;analisi musicale: se la musica
            arriva da un loopback dell&apos;uscita di sistema, manda la voce su un&apos;altra uscita.
          </p>
        </label>
      </div>
      <div className="toolbar">
        <button type="button" onClick={() => void devices.refresh()}>
          Aggiorna dispositivi
        </button>
      </div>
      {devices.error ? <p className="error">{devices.error}</p> : null}

      <div className="meters">
        <div className="meter-row">
          <div className="meter-label">
            Ingresso {view.clipping ? <strong className="error">CLIP</strong> : null}
          </div>
          <div className="meter-track">
            <div className="meter-fill" style={{ width: `${Math.min(100, view.level * 100)}%` }} />
          </div>
        </div>
      </div>

      {view.clipping === 'mic' ? (
        <p className="error">
          Clippa il microfono, prima dell&apos;app: abbassa il volume d&apos;ingresso in
          Impostazioni di Sistema → Suono → Ingresso (il gain qui non basta).
        </p>
      ) : view.clipping === 'gain' ? (
        <p className="error">Clippa dopo il gain: abbassa «Gain microfono».</p>
      ) : null}
      <p className="hint">
        Anti-larsen:{' '}
        {view.notchedHz.length > 0
          ? `fischi tagliati a ${view.notchedHz.map((hz) => `${hz} Hz`).join(', ')}`
          : 'nessun fischio rilevato'}
        . Tieni il microfono dietro o di lato alle casse.
      </p>

      <label className="field">
        <span>Carattere</span>
        <select
          value={settings.voiceCharacter}
          onChange={(e) =>
            onChange({
              voiceCharacter:
                e.target.value === 'profonda' || e.target.value === 'aliena'
                  ? e.target.value
                  : 'metamorphosis',
            })
          }
        >
          <option value="metamorphosis">Metamorphosis (grammatica approvata)</option>
          <option value="profonda">Profonda distorta (−5 semitoni, saturazione)</option>
          <option value="aliena">Aliena — trasmissione radio dallo spazio (autotune sul ritmo, metallo, eco)</option>
        </select>
      </label>
      <p className="hint">
        Non usare l&apos;Isolamento vocale di macOS: vale per tutta l&apos;app e toglie la
        musica all&apos;analisi di Brain.
      </p>

      <label>
        Gain microfono
        <input
          type="range"
          min={-24}
          max={24}
          step={0.5}
          value={settings.voiceInputGainDb}
          onChange={(e) => onChange({ voiceInputGainDb: Number(e.target.value) })}
        />
        <span className="mono">{settings.voiceInputGainDb.toFixed(1)} dB</span>
      </label>
      <label>
        Volume voce
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={settings.voiceOutputVolume}
          onChange={(e) => onChange({ voiceOutputVolume: Number(e.target.value) })}
        />
        <span className="mono">{Math.round(settings.voiceOutputVolume * 100)}%</span>
      </label>
      <label>
        VOICE INTENSITY
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={settings.voiceIntensity}
          onChange={(e) => onChange({ voiceIntensity: Number(e.target.value) })}
        />
        <span className="mono">{Math.round(settings.voiceIntensity * 100)}%</span>
      </label>

      <p className="hint">Stato percettivo: {perceptionText}</p>
      <p className="hint mono">
        Corpo {view.shape.formantSemitones >= 0 ? '+' : ''}
        {view.shape.formantSemitones.toFixed(1)} st (filtri risonanti) · Materia{' '}
        {Math.round(view.shape.ringWet * 100)}% · Spazio {Math.round(view.shape.reverbWet * 100)}%,
        coda {view.shape.reverbDecaySec.toFixed(1)} s · Pitch {view.shape.pitchSemitones.toFixed(1)} st ·
        Distorsione {Math.round(view.shape.drive * 100)}% · Flanger {Math.round(view.shape.flanger * 100)}% · Eco{' '}
        {Math.round(view.shape.echo * 100)}%
        {settings.voiceCharacter === 'aliena' && view.tuneHz !== null
          ? ` · Autotune ${noteName(view.tuneHz)}${view.rhythmLocked ? ' (sul ritmo)' : ' (ritmo non agganciato)'}`
          : ''}
      </p>
    </section>
  )
}
