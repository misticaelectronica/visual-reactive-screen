import type { AppSettings, BandEnergies, VisualStatePayload } from '@shared/types'
import type { BrainRhythmState } from './brain/brainRhythm'

// BLACK PANEL REVEAL — algoritmo di Morphing (PIANO-068 V1; brief Visual
// «Nuove grammatiche di morphing» §2.2/§4.3, nota del Vicario §6/§10).
//
// Grande nero dominante. La materia (lastre generate dai colori correnti
// `basePinkColor`/`hotPinkColor`, nessuna palette nuova: nota §9) esiste
// solo dentro pannelli rettangolari sospesi nel vuoto. Il pannello è
// l'operatore del morphing: si apre, cattura un frammento della lastra,
// la fa slittare, si accende, collassa o viene coperto da un rettangolo
// scuro. Il passaggio da una lastra alla successiva avviene per apparizione
// e occultamento, non per deformazione (nota §6): un pannello porta la
// materia nuova, cresce, mentre i pannelli vecchi collassano.
//
// Musica (nota §8, il basso è strutturale): low = spessore dei bordi e
// spinta dell'apertura; lowMid = scorrimento laterale dei pannelli e del
// loro contenuto; mid = ricomposizione (un pannello cambia posto); high =
// scanline e scintillio dei bordi, piccolo; beat = nuovi pannelli, linee di
// segnale, lampo solo sui colpi pieni; beatPhase = fase delle scanline.
// Tutte le durate sono in battiti (`musicalPosition`): nel silenzio il
// quadro resta fermo e visibile (Check Silenzio). Si muovono i pannelli,
// mai il quadro (Check Camera). Check Costo: poche `drawImage` per frame,
// lastre a 480×270 generate una volta per stato, 60 fps (30 in low power).

type RGB = { r: number; g: number; b: number }

type PanelClose = 'collassa' | 'copre'

type Panel = {
  plate: HTMLCanvasElement
  x: number
  y: number
  w: number
  h: number
  open: number
  closing: PanelClose | null
  close: number
  slide: number
  dir: number
  contentShift: number
  primary: boolean
}

type SignalLine = { y: number; x: number; length: number; dir: number; bornBeat: number; tint: number }

type ProfileTiming = { holdBeats: number; transitionBeats: number; maxPanels: number; openBeats: number }

const PLATE_WIDTH = 480
const PLATE_HEIGHT = 270
const SIGNAL_LINE_BEATS = 0.6
const FLASH_DECAY_BEATS = 0.4
const MAX_BEAT_STEP = 0.16
const SLIDE_PER_BEAT = 0.05
const MAX_SLIDE = 0.14

const COLD_EDGE = [118, 168, 255] as const
const INDIGO_EDGE = [122, 92, 255] as const
const MAGENTA_LINE = [214, 70, 168] as const

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0))
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const x = clamp01((value - edge0) / (edge1 - edge0))
  return x * x * (3 - 2 * x)
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

function hexToRgb(hex: string | undefined, fallback: RGB): RGB {
  const match = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex ?? '')
  if (!match) return fallback
  return { r: parseInt(match[1], 16), g: parseInt(match[2], 16), b: parseInt(match[3], 16) }
}

function seeded(seed: number): () => number {
  let state = (seed * 2654435761) >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Ritmo per profilo (brief §7: techno più fitto, ambient più vuoto). */
export function blackPanelTiming(profile: AppSettings['motionProfile'] | undefined): ProfileTiming {
  if (profile === 'techno') return { holdBeats: 16, transitionBeats: 4, maxPanels: 3, openBeats: 1 }
  if (profile === 'ambient') return { holdBeats: 40, transitionBeats: 12, maxPanels: 1, openBeats: 3 }
  return { holdBeats: 24, transitionBeats: 6, maxPanels: 2, openBeats: 1.5 }
}

/**
 * Pannello portatore della materia nuova durante il passaggio: si apre,
 * cresce fino al picco a metà passaggio e torna alla misura di permanenza.
 */
export function blackPanelCarrierSize(progress: number, rest: { w: number; h: number }): { w: number; h: number } {
  const p = clamp01(progress)
  const grow = smoothstep(0, 0.55, p) * (1 - smoothstep(0.7, 1, p))
  return { w: lerp(rest.w, 0.72, grow), h: lerp(rest.h, 0.7, grow) }
}

/** Lastra di materia: macchie e bande nei colori correnti, su nero. */
function createMatterPlate(seed: number, base: RGB, hot: RGB): HTMLCanvasElement {
  const plate = document.createElement('canvas')
  plate.width = PLATE_WIDTH
  plate.height = PLATE_HEIGHT
  const ctx = plate.getContext('2d')
  if (!ctx) return plate
  const random = seeded(seed)
  ctx.fillStyle = '#000000'
  ctx.fillRect(0, 0, PLATE_WIDTH, PLATE_HEIGHT)
  ctx.globalCompositeOperation = 'lighter'
  // Abbastanza macchie da non lasciare un pannello quasi vuoto.
  for (let index = 0; index < 10; index += 1) {
    const color = random() < 0.5 ? base : hot
    const x = random() * PLATE_WIDTH
    const y = random() * PLATE_HEIGHT
    const radius = 80 + random() * 160
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
    gradient.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, ${0.55 + random() * 0.35})`)
    gradient.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 0)`)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, PLATE_WIDTH, PLATE_HEIGHT)
  }
  for (let index = 0; index < 3; index += 1) {
    const color = random() < 0.5 ? hot : base
    const y = random() * PLATE_HEIGHT
    const height = 6 + random() * 30
    ctx.fillStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${0.18 + random() * 0.25})`
    ctx.fillRect(0, y, PLATE_WIDTH, height)
  }
  ctx.globalCompositeOperation = 'source-over'
  return plate
}

export function createBlackPanelMorphingCanvas(
  container: HTMLElement,
  rhythmSource?: () => BrainRhythmState,
) {
  const canvas = document.createElement('canvas')
  canvas.className = 'morphing-layer'
  Object.assign(canvas.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    background: 'transparent',
    // Su nero il blend `screen` lascia vedere il layer colore sotto
    // (flash compreso): il nero resta spazio operativo, non un tappo.
    mixBlendMode: 'screen',
  })
  container.appendChild(canvas)
  const ctx = canvas.getContext('2d')

  let rafId = 0
  let settings: AppSettings | null = null
  let bands: BandEnergies = { low: 0, lowMid: 0, mid: 0, high: 0 }
  let lastRenderAt = 0
  let lastMusicalPosition = rhythmSource?.().musicalPosition ?? 0
  let beats = 0
  let stateIndex = 0
  let phase: 'permanenza' | 'transizione' = 'permanenza'
  let phaseStartBeat = 0
  let currentPlate: HTMLCanvasElement | null = null
  let nextPlate: HTMLCanvasElement | null = null
  let carrier: Panel | null = null
  let paletteKey = ''
  const panels: Panel[] = []
  const lines: SignalLine[] = []
  let lastSpawnBeatIndex = -Infinity
  let lastSwitchBeatIndex = -Infinity
  let flashBeat = -Infinity
  let flashStrength = 0
  const random = seeded(Date.now() & 0xffff)

  const resize = () => {
    canvas.width = Math.max(1, container.clientWidth)
    canvas.height = Math.max(1, container.clientHeight)
  }
  window.addEventListener('resize', resize)
  resize()

  const colors = () => ({
    base: hexToRgb(settings?.basePinkColor, { r: 255, g: 40, b: 140 }),
    hot: hexToRgb(settings?.hotPinkColor, { r: 255, g: 90, b: 200 }),
  })

  const spawnPanel = (plate: HTMLCanvasElement, primary = false): Panel => {
    const w = primary ? 0.26 + random() * 0.1 : 0.08 + random() * 0.16
    const h = primary ? 0.3 + random() * 0.1 : 0.06 + random() * 0.16
    let x = 0.5
    let y = 0.5
    for (let attempt = 0; attempt < 8; attempt += 1) {
      x = 0.12 + random() * 0.76
      y = 0.12 + random() * 0.76
      const overlaps = panels.some((panel) =>
        !panel.closing && Math.abs(panel.x - x) < (panel.w + w) / 2 && Math.abs(panel.y - y) < (panel.h + h) / 2)
      if (!overlaps) break
    }
    return {
      plate, x, y, w, h,
      open: 0,
      closing: null,
      close: 0,
      slide: 0,
      dir: random() < 0.5 ? -1 : 1,
      contentShift: 0,
      primary,
    }
  }

  const startState = () => {
    const { base, hot } = colors()
    currentPlate = createMatterPlate(stateIndex * 7919 + 13, base, hot)
    panels.length = 0
    panels.push(spawnPanel(currentPlate, true))
  }

  const step = (rhythm: BrainRhythmState | undefined, beatStep: number) => {
    if (!settings || !currentPlate) return
    const timing = blackPanelTiming(settings.motionProfile)
    const musical = rhythm?.active === true
    const beat = musical && rhythm?.beat === true
    const beatPulse = rhythm?.beatPulse ?? 0

    for (const panel of panels) {
      // Apertura: il basso la spinge, il silenzio la ferma.
      if (panel.open < 1) panel.open = Math.min(1, panel.open + (beatStep / timing.openBeats) * (1 + bands.low * 0.8))
      if (panel.closing) panel.close = Math.min(1, panel.close + beatStep / timing.openBeats)
      if (musical) {
        panel.slide = Math.max(-MAX_SLIDE, Math.min(MAX_SLIDE, panel.slide + panel.dir * bands.lowMid * beatStep * SLIDE_PER_BEAT))
        panel.contentShift += panel.dir * bands.lowMid * beatStep * 0.03
      }
    }
    for (let index = panels.length - 1; index >= 0; index -= 1) {
      if (panels[index].closing && panels[index].close >= 1) panels.splice(index, 1)
    }

    const elapsed = beats - phaseStartBeat
    if (phase === 'permanenza') {
      if (elapsed >= timing.holdBeats && nextPlate === null) {
        const { base, hot } = colors()
        nextPlate = createMatterPlate((stateIndex + 1) * 7919 + 13, base, hot)
        carrier = spawnPanel(nextPlate, true)
        panels.push(carrier)
        phase = 'transizione'
        phaseStartBeat = beats
      } else if (beat && beatPulse > 0.3) {
        const beatIndex = rhythm?.beatIndex ?? 0
        const live = panels.filter((panel) => !panel.closing)
        if (live.length < timing.maxPanels && beatIndex - lastSpawnBeatIndex >= 2) {
          panels.push(spawnPanel(currentPlate))
          lastSpawnBeatIndex = beatIndex
        } else if (bands.mid > 0.4 && beatIndex - lastSwitchBeatIndex >= 4) {
          // Ricomposizione: un pannello secondario collassa, un altro nasce.
          const secondary = live.find((panel) => !panel.primary)
          if (secondary) {
            secondary.closing = random() < 0.5 ? 'collassa' : 'copre'
            panels.push(spawnPanel(currentPlate))
            lastSwitchBeatIndex = beatIndex
          }
        }
      }
    } else if (carrier) {
      const progress = clamp01(elapsed / timing.transitionBeats)
      const rest = { w: 0.3, h: 0.34 }
      const size = blackPanelCarrierSize(progress, rest)
      carrier.w = size.w
      carrier.h = size.h
      carrier.x = lerp(carrier.x, 0.5, smoothstep(0, 0.55, progress) * 0.08)
      carrier.y = lerp(carrier.y, 0.5, smoothstep(0, 0.55, progress) * 0.08)
      // I pannelli vecchi cedono uno dopo l'altro: collassano o vengono coperti.
      let order = 0
      for (const panel of panels) {
        if (panel === carrier || panel.closing) continue
        if (progress > 0.3 + order * 0.12) panel.closing = random() < 0.5 ? 'collassa' : 'copre'
        order += 1
      }
      if (progress >= 1) {
        stateIndex += 1
        currentPlate = carrier.plate
        nextPlate = null
        carrier.primary = true
        carrier = null
        phase = 'permanenza'
        phaseStartBeat = beats
      }
    }

    if (beat) {
      const kick = clamp01(rhythm?.kickEnvelope ?? beatPulse)
      // Il pannello «diventa accecante» solo sui colpi pieni.
      if (kick > 0.6) {
        flashBeat = beats
        flashStrength = kick
      }
      const anchor = carrier ?? panels.find((panel) => panel.primary && !panel.closing)
      if (anchor && beatPulse > 0.2) {
        const count = 1 + Math.round(beatPulse * 2)
        for (let index = 0; index < count; index += 1) {
          const dir = random() < 0.5 ? -1 : 1
          lines.push({
            y: anchor.y - anchor.h / 2 + random() * anchor.h,
            x: anchor.x + anchor.slide + (dir * anchor.w) / 2,
            length: 0.06 + beatPulse * 0.26,
            dir,
            bornBeat: beats,
            tint: random(),
          })
        }
      }
    }
    for (let index = lines.length - 1; index >= 0; index -= 1) {
      if (beats - lines[index].bornBeat > SIGNAL_LINE_BEATS) lines.splice(index, 1)
    }
  }

  const draw = (rhythm: BrainRhythmState | undefined) => {
    if (!ctx) return
    const width = canvas.width
    const height = canvas.height
    ctx.fillStyle = '#000000'
    ctx.fillRect(0, 0, width, height)
    const flash = flashStrength * (1 - clamp01((beats - flashBeat) / FLASH_DECAY_BEATS))
    const edgeWidth = 1 + bands.low * 2.6
    const scanAlpha = bands.high * 0.18
    const scanOffset = (rhythm?.beatPhase ?? 0) * 3
    for (const panel of panels) {
      const openH = smoothstep(0, 1, panel.open)
      const openW = lerp(0.55, 1, openH)
      const collapse = panel.closing === 'collassa' ? 1 - smoothstep(0, 1, panel.close) : 1
      const w = panel.w * width * openW
      const h = panel.h * height * openH * collapse
      if (w < 1 || h < 1) continue
      const cx = (panel.x + panel.slide) * width
      const cy = panel.y * height
      const x = cx - w / 2
      const y = cy - h / 2
      // Il pannello cattura il frammento della lastra che sta sotto di lui.
      const shift = ((panel.contentShift % 1) + 1) % 1
      const sx = ((((x / width + shift) % 1) + 1) % 1) * PLATE_WIDTH
      const srcW = Math.min(PLATE_WIDTH, (w / width) * PLATE_WIDTH)
      const sy = Math.max(0, (y / height) * PLATE_HEIGHT)
      const sh = Math.max(1, Math.min(PLATE_HEIGHT - sy, (h / height) * PLATE_HEIGHT))
      if (srcW > 0.5) {
        // Lo scorrimento del contenuto rientra dal lato opposto della lastra.
        const first = Math.min(srcW, PLATE_WIDTH - sx)
        ctx.drawImage(panel.plate, sx, sy, first, sh, x, y, (first / srcW) * w, h)
        if (srcW - first > 0.5) {
          ctx.drawImage(panel.plate, 0, sy, srcW - first, sh, x + (first / srcW) * w, y, ((srcW - first) / srcW) * w, h)
        }
      }
      if (flash > 0.01 && !panel.closing) {
        ctx.fillStyle = `rgba(255, 255, 255, ${(flash * 0.26).toFixed(3)})`
        ctx.fillRect(x, y, w, h)
      }
      if (scanAlpha > 0.004) {
        ctx.fillStyle = `rgba(0, 0, 0, ${scanAlpha.toFixed(3)})`
        for (let line = y + scanOffset; line < y + h; line += 3) ctx.fillRect(x, line, w, 1)
      }
      if (panel.closing === 'copre') {
        ctx.fillStyle = '#000000'
        ctx.fillRect(x, y, w * smoothstep(0, 1, panel.close), h)
      }
      const tint = panel.primary ? COLD_EDGE : INDIGO_EDGE
      const edgeAlpha = (0.32 + bands.high * 0.3 + flash * 0.3) * (panel.closing ? 1 - panel.close : 1)
      ctx.strokeStyle = `rgba(${tint[0]}, ${tint[1]}, ${tint[2]}, ${edgeAlpha.toFixed(3)})`
      ctx.lineWidth = edgeWidth
      ctx.strokeRect(x, y, w, h)
    }
    for (const line of lines) {
      const life = 1 - (beats - line.bornBeat) / SIGNAL_LINE_BEATS
      if (life <= 0) continue
      const color = line.tint > 0.7 ? MAGENTA_LINE : COLD_EDGE
      ctx.fillStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${(life * 0.55).toFixed(3)})`
      const length = line.length * width * (0.4 + 0.6 * (1 - life))
      const x = line.x * width
      ctx.fillRect(line.dir > 0 ? x : x - length, line.y * height, length, 1 + bands.lowMid * 1.5)
    }
  }

  const render = () => {
    rafId = requestAnimationFrame(render)
    if (!ctx || !settings) return
    const now = performance.now()
    const frameMs = settings.lowPowerMode === true ? 1000 / 30 : 1000 / 60
    if (now - lastRenderAt < frameMs) return
    lastRenderAt = now
    const key = `${settings.basePinkColor}|${settings.hotPinkColor}`
    if (!currentPlate || key !== paletteKey) {
      paletteKey = key
      nextPlate = null
      carrier = null
      phase = 'permanenza'
      phaseStartBeat = beats
      startState()
    }
    const rhythm = rhythmSource?.()
    const position = rhythm?.musicalPosition ?? lastMusicalPosition
    const beatStep = rhythm?.active === true
      ? Math.max(0, Math.min(MAX_BEAT_STEP, position - lastMusicalPosition))
      : 0
    lastMusicalPosition = position
    beats += beatStep
    step(rhythm, beatStep)
    draw(rhythm)
  }
  rafId = requestAnimationFrame(render)

  return {
    setOpacity(opacity: number) {
      canvas.style.opacity = String(clamp01(opacity))
    },
    updateState(payload: VisualStatePayload) {
      if (payload.settings) settings = payload.settings
      if (payload.bandEnergies) bands = payload.bandEnergies
    },
    destroy() {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      canvas.remove()
      panels.length = 0
      lines.length = 0
    },
  }
}
