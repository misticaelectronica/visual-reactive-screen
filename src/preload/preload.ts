import { contextBridge, ipcRenderer } from 'electron'
import {
  IPC_CHANNELS,
  type AppSettings,
  type BrainVoicePerceptionPayload,
  type BrainVoiceRhythmPayload,
  type ControlApi,
  type DisplayInfo,
  type DmxInterface,
  type DmxProducerCommand,
  type OutputApi,
  type PublicSessionStatus,
  type VisualStatePayload,
} from '@shared/types'

const controlApi: ControlApi = {
  dominaKey: () => ipcRenderer.send(IPC_CHANNELS.dominaKey),
  dominaButton: () => ipcRenderer.send(IPC_CHANNELS.dominaButton),
  dmxOpen: (kind: DmxInterface) =>
    ipcRenderer.invoke(IPC_CHANNELS.dmxOpen, kind) as Promise<{ ok: boolean; error?: string }>,
  dmxSend: (universe: Uint8Array) =>
    ipcRenderer.invoke(IPC_CHANNELS.dmxSend, universe) as Promise<{ ok: boolean; error?: string }>,
  dmxClose: () => ipcRenderer.invoke(IPC_CHANNELS.dmxClose) as Promise<void>,
  dmxCaptureScreen: () => ipcRenderer.invoke(IPC_CHANNELS.dmxCaptureScreen) as Promise<Uint8Array | null>,
  onDmxProducer: (cb: (command: DmxProducerCommand) => void) => {
    const channel = IPC_CHANNELS.dmxProducerPush
    const handler = (_event: unknown, command: DmxProducerCommand) => cb(command)
    ipcRenderer.on(channel, handler)
    return () => ipcRenderer.removeListener(channel, handler)
  },
  onBioPerception: (cb: (payload: BrainVoicePerceptionPayload) => void) => {
    const channel = IPC_CHANNELS.bioPerceptionPush
    const handler = (_event: unknown, payload: BrainVoicePerceptionPayload) => cb(payload)
    ipcRenderer.on(channel, handler)
    return () => ipcRenderer.removeListener(channel, handler)
  },
  onVoiceRhythm: (cb: (payload: BrainVoiceRhythmPayload) => void) => {
    const channel = IPC_CHANNELS.voiceRhythmPush
    const handler = (_event: unknown, payload: BrainVoiceRhythmPayload) => cb(payload)
    ipcRenderer.on(channel, handler)
    return () => ipcRenderer.removeListener(channel, handler)
  },
  getDisplays: () => ipcRenderer.invoke(IPC_CHANNELS.getDisplays) as Promise<DisplayInfo[]>,
  openOutput: (displayId: number) =>
    ipcRenderer.invoke(IPC_CHANNELS.openOutput, displayId) as Promise<{
      ok: boolean
      error?: string
    }>,
  closeOutput: () => ipcRenderer.invoke(IPC_CHANNELS.closeOutput) as Promise<void>,
  saveSettings: (settings: AppSettings) =>
    ipcRenderer.invoke(IPC_CHANNELS.saveSettings, settings) as Promise<void>,
  loadSettings: () =>
    ipcRenderer.invoke(IPC_CHANNELS.loadSettings) as Promise<AppSettings | null>,
  sendVisualState: (state: VisualStatePayload) => {
    ipcRenderer.send(IPC_CHANNELS.sendVisualState, state)
  },
  onOutputClosed: (cb: () => void) => {
    const channel = IPC_CHANNELS.outputClosed
    const handler = () => cb()
    ipcRenderer.on(channel, handler)
    return () => ipcRenderer.removeListener(channel, handler)
  },
  startPublicSession: (csvUrl: string, formUrl: string) =>
    ipcRenderer.invoke(IPC_CHANNELS.publicSessionStart, csvUrl, formUrl) as Promise<{
      ok: boolean
      error?: string
    }>,
  stopPublicSession: () =>
    ipcRenderer.invoke(IPC_CHANNELS.publicSessionStop) as Promise<void>,
  onPublicSessionStatus: (cb: (status: PublicSessionStatus) => void) => {
    const channel = IPC_CHANNELS.publicSessionStatus
    const handler = (_event: unknown, status: PublicSessionStatus) => cb(status)
    ipcRenderer.on(channel, handler)
    return () => ipcRenderer.removeListener(channel, handler)
  },
}

const outputApi: OutputApi = {
  sendDmxColors: (command: DmxProducerCommand) => {
    ipcRenderer.send(IPC_CHANNELS.dmxProducer, command)
  },
  sendBioPerception: (payload: BrainVoicePerceptionPayload) => {
    ipcRenderer.send(IPC_CHANNELS.bioPerception, payload)
  },
  sendVoiceRhythm: (payload: BrainVoiceRhythmPayload) => {
    ipcRenderer.send(IPC_CHANNELS.voiceRhythm, payload)
  },
  onVisualState: (cb: (state: VisualStatePayload) => void) => {
    const handler = (_event: unknown, state: VisualStatePayload) => {
      cb(state)
    }
    ipcRenderer.on(IPC_CHANNELS.visualStatePush, handler)
    return () => ipcRenderer.removeListener(IPC_CHANNELS.visualStatePush, handler)
  },
  sendVisualStateAck: (sequenceNumber) => {
    ipcRenderer.send(IPC_CHANNELS.visualStateAck, { sequenceNumber })
  },
  notifyVisualStateReady: () => {
    ipcRenderer.send(IPC_CHANNELS.visualStateAck, { ready: true })
  },
  vectorizeBrainImage: (bytes, options) =>
    ipcRenderer.invoke(IPC_CHANNELS.vectorizeBrainImage, bytes, options) as ReturnType<
      OutputApi['vectorizeBrainImage']
    >,
  readBrainConfigFile: (fileName) =>
    ipcRenderer.invoke(IPC_CHANNELS.readBrainConfigFile, fileName) as Promise<string>,
  listAnimatedSvgs: () =>
    ipcRenderer.invoke(IPC_CHANNELS.listAnimatedSvgs) as Promise<string[]>,
  readAnimatedSvg: (fileName) =>
    ipcRenderer.invoke(IPC_CHANNELS.readAnimatedSvg, fileName) as Promise<string>,
  listDominaImages: () =>
    ipcRenderer.invoke(IPC_CHANNELS.listDominaImages) as Promise<string[]>,
  readDominaImage: (fileName) =>
    ipcRenderer.invoke(IPC_CHANNELS.readDominaImage, fileName) as Promise<Uint8Array>,
  dominaKey: () => ipcRenderer.send(IPC_CHANNELS.dominaKey),
  onDominaToggle: (cb: () => void) => {
    const channel = IPC_CHANNELS.dominaToggle
    const handler = () => cb()
    ipcRenderer.on(channel, handler)
    return () => ipcRenderer.removeListener(channel, handler)
  },
  writeBrainPhrasesFile: (content) =>
    ipcRenderer.invoke(IPC_CHANNELS.writeBrainPhrasesFile, content) as Promise<void>,
  saveConsciousnessMemory: (draft) =>
    ipcRenderer.invoke(IPC_CHANNELS.saveConsciousnessMemory, draft) as ReturnType<
      OutputApi['saveConsciousnessMemory']
    >,
  updateConsciousnessState: (snapshot) =>
    ipcRenderer.invoke(IPC_CHANNELS.updateConsciousnessState, snapshot) as ReturnType<
      OutputApi['updateConsciousnessState']
    >,
  suggestConsciousnessMotion: (query) =>
    ipcRenderer.invoke(IPC_CHANNELS.suggestConsciousnessMotion, query) as ReturnType<
      OutputApi['suggestConsciousnessMotion']
    >,
  saveDreamImage: (request) =>
    ipcRenderer.invoke(IPC_CHANNELS.saveDreamImage, request) as ReturnType<
      OutputApi['saveDreamImage']
    >,
  queryDreamImageEntries: () =>
    ipcRenderer.invoke(IPC_CHANNELS.queryDreamImageEntries) as ReturnType<
      OutputApi['queryDreamImageEntries']
    >,
  loadDreamImages: (fileNames) =>
    ipcRenderer.invoke(IPC_CHANNELS.loadDreamImages, fileNames) as ReturnType<
      OutputApi['loadDreamImages']
    >,
  onPublicSessionStatus: (cb: (status: PublicSessionStatus) => void) => {
    const channel = IPC_CHANNELS.publicSessionStatus
    const handler = (_event: unknown, status: PublicSessionStatus) => cb(status)
    ipcRenderer.on(channel, handler)
    return () => ipcRenderer.removeListener(channel, handler)
  },
  onPublicOnlinePhrase: (cb: (text: string) => void) => {
    const channel = IPC_CHANNELS.publicOnlinePhrase
    const handler = (_event: unknown, text: string) => cb(text)
    ipcRenderer.on(channel, handler)
    return () => ipcRenderer.removeListener(channel, handler)
  },
  onToggleBioOverlay: (cb: () => void) => {
    const channel = IPC_CHANNELS.toggleBioOverlay
    const handler = () => cb()
    ipcRenderer.on(channel, handler)
    return () => ipcRenderer.removeListener(channel, handler)
  },
  onBioAudioMarker: (cb: (marker: string | null) => void) => {
    const channel = IPC_CHANNELS.bioAudioMarker
    const handler = (_event: unknown, marker: string | null) => cb(marker)
    ipcRenderer.on(channel, handler)
    return () => ipcRenderer.removeListener(channel, handler)
  },
}

function isOutputEntry(): boolean {
  const href = window.location.href
  return href.includes('output.html')
}

const role = isOutputEntry() ? 'output' : 'control'
console.log(`[preload] href=${window.location.href} role=${role}`)

if (isOutputEntry()) {
  contextBridge.exposeInMainWorld('fxOutput', outputApi)
  console.log('[preload] exposed fxOutput')
} else {
  contextBridge.exposeInMainWorld('fxControl', controlApi)
  console.log('[preload] exposed fxControl')
}
