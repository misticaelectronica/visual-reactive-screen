import { afterEach, describe, expect, it, vi } from 'vitest'
import { act, createElement } from 'react'
import { createRoot } from 'react-dom/client'

// Regressione (2026-11-28): ogni rotazione riavviava l'effetto, che ruotava
// di nuovo senza attesa. Cambi a catena e «No Morphing» di un istante.
describe('rotazione morphing nel Control', () => {
  afterEach(() => {
    vi.useRealTimers()
    document.body.textContent = ''
  })

  it('ruota con le attese previste, senza catene', async () => {
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'Date', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'],
    })
    ;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true
    const changes: { t: number; key: string }[] = []
    let last = ''
    ;(window as unknown as { fxControl: unknown }).fxControl = new Proxy({}, {
      get: (_target, key) => {
        if (key === 'sendVisualState') {
          return (state: { settings?: { useMorphing: boolean; morphingAlgorithm: string; morphingPresetId: string } }) => {
            const s = state.settings
            if (!s) return
            const k = s.useMorphing ? `${s.morphingAlgorithm}:${s.morphingPresetId}` : 'none'
            if (k !== last) {
              last = k
              changes.push({ t: Date.now(), key: k })
            }
          }
        }
        if (key === 'getDisplays') return () => Promise.resolve([])
        if (String(key).startsWith('on')) return () => () => {}
        return () => Promise.resolve(undefined)
      },
    })
    Object.defineProperty(navigator, 'mediaDevices', {
      value: {
        enumerateDevices: async () => [],
        getUserMedia: async () => { throw new Error('nessun microfono nel test') },
        addEventListener() {},
        removeEventListener() {},
      },
      configurable: true,
    })
    const { ControlApp } = await import('./ControlApp')
    const host = document.createElement('div')
    document.body.appendChild(host)
    const root = createRoot(host)
    await act(async () => { root.render(createElement(ControlApp)) })
    for (let second = 0; second < 900; second += 1) {
      await act(async () => { vi.advanceTimersByTime(1000) })
    }
    root.unmount()

    // Dalla prima rotazione in poi, mai due cambi a meno di 18 s.
    const rotations = changes.slice(1)
    expect(rotations.length).toBeGreaterThan(10)
    for (let i = 1; i < rotations.length; i += 1) {
      expect(rotations[i].t - rotations[i - 1].t).toBeGreaterThanOrEqual(17_000)
    }
  }, 60_000)
})
