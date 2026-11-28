import type { AppSettings, BandEnergies, VisualStatePayload } from '@shared/types'
import type { BrainRhythmState } from './brain/brainRhythm'

// FLUID LATTICE MORPH — algoritmo di Morphing (PIANO-068 V1; brief Visual
// «Nuove grammatiche di morphing» §2.1/§4.1, nota del Vicario §6/§10).
//
// Su fondo nero, isole sinuose con margini incandescenti e massa interna
// più scura a gradiente; liane sottili ne ripetono il contorno come una
// topografia fusa. Le isole nascono dai contorni della materia: ogni stato
// è una lastra generata dai colori correnti (`basePinkColor`/
// `hotPinkColor`, nessuna palette nuova: nota §9), e il campo delle isole
// è il suo bordo percettivo (gradiente di luminanza, sfocato, equalizzato).
// La forma non ha stati fermi (disp. Capo Supremo 2026-11-28: «deve
// fluire di più e pulsare di meno, forma dinamica infinita»): il campo di A
// si trasforma senza sosta in quello di B, e appena B è raggiunto nasce la
// materia successiva. Le isole si fondono, si estendono, vengono assorbite
// e ne emergono di nuove; i colori della massa passano da A a B. Sopra, un
// flusso a più onde con fasi diverse fa scorrere il campo come liquido.
//
// Musica (nota §8, il basso è strutturale): il tempo del flusso e della
// trasformazione è il tempo musicale (`musicalPosition`), accelerato da
// basso e lowMid levigati; mid levigato = ampiezza del flusso; high =
// scintillio dei bordi, piccolo; beat = solo calore della membrana (dal
// freddo all'ambra), mai la forma: niente pulsazione. Nel silenzio il tempo
// musicale è fermo, quindi il campo resta fermo e visibile (Check
// Silenzio). Si deforma la materia, mai il quadro (Check Camera).
// Check Costo: campo a 192×108 (128×72 in low power) scalato dal browser,
// 30 fps (20 in low power), un `putImageData` per frame; lastre e campi
// calcolati una volta per stato.

type RGB = { r: number; g: number; b: number }

type Matter = {
  field: Float32Array
  colors: Uint8ClampedArray
}


const NORMAL_SIZE = { width: 192, height: 108 }
const LOW_SIZE = { width: 128, height: 72 }
const MAX_BEAT_STEP = 0.16
const HEAT_DECAY_BEATS = 2.4
// Levigatura delle bande per frame: il flusso segue l'energia, non i colpi.
const BAND_SMOOTHING = 0.035
const BASE_FLOW_AMPLITUDE = 3.2
const MID_FLOW_AMPLITUDE = 3.4
const BLUR_RADIUS = 4

const COBALT = [38, 88, 255] as const
const INDIGO = [96, 58, 226] as const
const AMBER = [255, 146, 46] as const
const ACID = [226, 255, 64] as const

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0))
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  const x = clamp01((value - edge0) / (edge1 - edge0))
  return x * x * (3 - 2 * x)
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

function hash(x: number, y: number, step: number): number {
  const value = Math.sin(x * 127.1 + y * 311.7 + step * 74.7) * 43758.5453
  return value - Math.floor(value)
}

/** Battiti per trasformare una materia nella successiva, senza soste. */
export function fluidLatticeCycleBeats(profile: AppSettings['motionProfile'] | undefined): number {
  if (profile === 'techno') return 20
  if (profile === 'ambient') return 56
  return 32
}

function boxBlur(values: Float32Array, width: number, height: number, radius: number): Float32Array {
  const horizontal = new Float32Array(values.length)
  const out = new Float32Array(values.length)
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let sum = 0
      let count = 0
      for (let k = -radius; k <= radius; k += 1) {
        const xx = x + k
        if (xx < 0 || xx >= width) continue
        sum += values[y * width + xx]
        count += 1
      }
      horizontal[y * width + x] = sum / count
    }
  }
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      let sum = 0
      let count = 0
      for (let k = -radius; k <= radius; k += 1) {
        const yy = y + k
        if (yy < 0 || yy >= height) continue
        sum += horizontal[yy * width + x]
        count += 1
      }
      out[y * width + x] = sum / count
    }
  }
  return out
}

/** Ranghi in [0,1]: la soglia delle isole copre sempre la stessa quota di quadro. */
export function equalizeField(values: Float32Array): Float32Array {
  const order = Array.from(values.keys()).sort((a, b) => values[a] - values[b])
  const out = new Float32Array(values.length)
  const last = Math.max(1, values.length - 1)
  order.forEach((index, rank) => { out[index] = rank / last })
  return out
}

/** Campo dalla luminanza: bordo percettivo sfocato più un poco di luce. */
export function latticeFieldFromLuminance(luminance: Float32Array, width: number, height: number): Float32Array {
  const raw = new Float32Array(width * height)
  for (let y = 1; y < height - 1; y += 1) {
    for (let x = 1; x < width - 1; x += 1) {
      const i = y * width + x
      const gx = luminance[i + 1] - luminance[i - 1]
      const gy = luminance[i + width] - luminance[i - width]
      raw[i] = Math.sqrt(gx * gx + gy * gy) + luminance[i] * 0.15
    }
  }
  return equalizeField(boxBlur(boxBlur(raw, width, height, BLUR_RADIUS), width, height, BLUR_RADIUS))
}

/** Lastra di materia: liane spesse e macchie nei colori correnti. */
function createMatter(seed: number, base: RGB, hot: RGB, width: number, height: number): Matter | null {
  const plate = document.createElement('canvas')
  plate.width = width
  plate.height = height
  const ctx = plate.getContext('2d', { willReadFrequently: true })
  if (!ctx) return null
  const random = seeded(seed)
  ctx.fillStyle = '#000000'
  ctx.fillRect(0, 0, width, height)
  ctx.globalCompositeOperation = 'lighter'
  ctx.lineCap = 'round'
  for (let index = 0; index < 5; index += 1) {
    const color = random() < 0.5 ? base : hot
    ctx.strokeStyle = `rgba(${color.r}, ${color.g}, ${color.b}, ${0.5 + random() * 0.4})`
    ctx.lineWidth = height * (0.05 + random() * 0.12)
    ctx.beginPath()
    ctx.moveTo(random() * width, random() * height)
    ctx.bezierCurveTo(
      random() * width, random() * height,
      random() * width, random() * height,
      random() * width, random() * height,
    )
    ctx.stroke()
  }
  for (let index = 0; index < 4; index += 1) {
    const color = random() < 0.5 ? hot : base
    const x = random() * width
    const y = random() * height
    const radius = height * (0.12 + random() * 0.3)
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius)
    gradient.addColorStop(0, `rgba(${color.r}, ${color.g}, ${color.b}, 0.8)`)
    gradient.addColorStop(1, `rgba(${color.r}, ${color.g}, ${color.b}, 0)`)
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, width, height)
  }
  ctx.globalCompositeOperation = 'source-over'
  let data: Uint8ClampedArray
  try {
    data = ctx.getImageData(0, 0, width, height).data
  } catch {
    return null
  }
  const luminance = new Float32Array(width * height)
  const colors = new Uint8ClampedArray(width * height * 3)
  for (let index = 0; index < luminance.length; index += 1) {
    const r = data[index * 4]
    const g = data[index * 4 + 1]
    const b = data[index * 4 + 2]
    luminance[index] = (r * 0.2126 + g * 0.7152 + b * 0.0722) / 255
    // Il colore della massa è quello della materia, anche dove la lastra è scura.
    const peak = Math.max(1, r, g, b)
    const lift = Math.min(3, 200 / peak)
    colors[index * 3] = r * lift
    colors[index * 3 + 1] = g * lift
    colors[index * 3 + 2] = b * lift
  }
  // Il colore si sparge un poco, così la massa non resta nera dove la lastra lo era.
  return { field: latticeFieldFromLuminance(luminance, width, height), colors: spreadColors(colors, width, height, base) }
}

function spreadColors(colors: Uint8ClampedArray, width: number, height: number, fallback: RGB): Uint8ClampedArray {
  const out = new Uint8ClampedArray(colors.length)
  for (let channel = 0; channel < 3; channel += 1) {
    const values = new Float32Array(width * height)
    for (let index = 0; index < values.length; index += 1) values[index] = colors[index * 3 + channel]
    const blurred = boxBlur(boxBlur(values, width, height, 6), width, height, 6)
    const floor = channel === 0 ? fallback.r : channel === 1 ? fallback.g : fallback.b
    for (let index = 0; index < values.length; index += 1) {
      out[index * 3 + channel] = Math.max(blurred[index], floor * 0.35)
    }
  }
  return out
}

export function createFluidLatticeMorphingCanvas(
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
    mixBlendMode: 'screen',
  })
  container.appendChild(canvas)
  const ctx = canvas.getContext('2d')

  let rafId = 0
  let settings: AppSettings | null = null
  let bands: BandEnergies = { low: 0, lowMid: 0, mid: 0, high: 0 }
  let lastRenderAt = 0
  let lastMusicalPosition = rhythmSource?.().musicalPosition ?? 0
  let stateIndex = 0
  let transitionProgress = 0
  let flowTime = 0
  const smooth: BandEnergies = { low: 0, lowMid: 0, mid: 0, high: 0 }
  let current: Matter | null = null
  let next: Matter | null = null
  let configKey = ''
  let size = NORMAL_SIZE
  let image: ImageData | null = null
  let heat = 0

  const colors = () => ({
    base: hexToRgb(settings?.basePinkColor, { r: 255, g: 40, b: 140 }),
    hot: hexToRgb(settings?.hotPinkColor, { r: 255, g: 90, b: 200 }),
  })

  const makeMatter = (index: number) => {
    const { base, hot } = colors()
    return createMatter(index * 7919 + 101, base, hot, size.width, size.height)
  }

  const step = (rhythm: BrainRhythmState | undefined, beatStep: number) => {
    if (!settings || !current) return
    const musical = rhythm?.active === true
    if (musical) {
      smooth.low += (bands.low - smooth.low) * BAND_SMOOTHING
      smooth.lowMid += (bands.lowMid - smooth.lowMid) * BAND_SMOOTHING
      smooth.mid += (bands.mid - smooth.mid) * BAND_SMOOTHING
      smooth.high += (bands.high - smooth.high) * BAND_SMOOTHING
    }
    if (musical && rhythm?.beat) heat = Math.max(heat, clamp01(rhythm.beatPulse) * 0.8)
    else heat *= Math.max(0, 1 - beatStep / HEAT_DECAY_BEATS)
    // Basso e lowMid accelerano lo scorrere; senza battiti il tempo è fermo.
    const drive = 0.7 + smooth.low * 0.5 + smooth.lowMid * 0.6
    flowTime += beatStep * 0.22 * drive
    next ??= makeMatter(stateIndex + 1)
    if (!next) return
    transitionProgress += (beatStep * drive) / fluidLatticeCycleBeats(settings.motionProfile)
    if (transitionProgress >= 1) {
      current = next
      stateIndex += 1
      next = makeMatter(stateIndex + 1)
      transitionProgress -= 1
    }
  }

  const draw = (rhythm: BrainRhythmState | undefined, now: number) => {
    if (!ctx || !current) return
    const { width, height } = size
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width
      canvas.height = height
      image = null
    }
    image ??= ctx.createImageData(width, height)
    const pixels = image.data
    const musical = rhythm?.active === true
    // Lineare: nessun rallentamento ai capi, la forma non si ferma mai.
    const t = next ? clamp01(transitionProgress) : 0
    const fieldA = current.field
    const fieldB = next?.field ?? fieldA
    const colorsA = current.colors
    const colorsB = next?.colors ?? colorsA
    const threshold = 0.6 - smooth.low * 0.04
    const membrane = 0.04 + smooth.low * 0.012
    const lianaThreshold = threshold - 0.15
    const amplitude = BASE_FLOW_AMPLITUDE + smooth.mid * MID_FLOW_AMPLITUDE
    const tau = flowTime
    const sparkle = musical ? smooth.high * 0.35 : 0
    const sparkleStep = Math.floor(now / 70)
    const sampleField = (field: Float32Array, fx: number, fy: number) => {
      const x0 = Math.min(width - 2, Math.max(0, Math.floor(fx)))
      const y0 = Math.min(height - 2, Math.max(0, Math.floor(fy)))
      const ax = clamp01(fx - x0)
      const ay = clamp01(fy - y0)
      const i0 = y0 * width + x0
      const top = field[i0] + (field[i0 + 1] - field[i0]) * ax
      const bottom = field[i0 + width] + (field[i0 + width + 1] - field[i0 + width]) * ax
      return top + (bottom - top) * ay
    }
    for (let y = 0; y < height; y += 1) {
      for (let x = 0; x < width; x += 1) {
        // Onde con fasi e direzioni diverse: scorre la materia, non il quadro.
        const wx = amplitude * (Math.sin(y * 0.09 + tau * 1.3) + 0.55 * Math.sin(y * 0.23 - x * 0.05 + tau * 2.1))
        const wy = amplitude * (Math.cos(x * 0.08 - tau * 1.1) + 0.55 * Math.cos(x * 0.21 + y * 0.06 + tau * 1.7))
        const fx = x + wx
        const fy = y + wy
        const sx = Math.min(width - 1, Math.max(0, Math.round(fx)))
        const sy = Math.min(height - 1, Math.max(0, Math.round(fy)))
        const i = sy * width + sx
        const valueA = sampleField(fieldA, fx, fy)
        const value = valueA + (sampleField(fieldB, fx, fy) - valueA) * t
        const inside = smoothstep(threshold - membrane * 0.4, threshold + membrane * 0.4, value)
        let edge = Math.max(0, 1 - Math.abs(value - threshold) / membrane)
        edge *= edge
        if (sparkle > 0) edge *= 1 + sparkle * (hash(x, y, sparkleStep) - 0.5)
        let liana = Math.max(0, 1 - Math.abs(value - lianaThreshold) / (membrane * 0.45))
        liana *= liana * 0.35
        const depth = clamp01((value - threshold) / Math.max(0.05, 1 - threshold))
        const mass = inside * (0.16 + depth * 0.3)
        const c = i * 3
        const mr = colorsA[c] + (colorsB[c] - colorsA[c]) * t
        const mg = colorsA[c + 1] + (colorsB[c + 1] - colorsA[c + 1]) * t
        const mb = colorsA[c + 2] + (colorsB[c + 2] - colorsA[c + 2]) * t
        const cold = value > 0.8 ? INDIGO : COBALT
        const warm = clamp01(heat * edge * 1.4)
        const acid = heat > 0.85 && edge > 0.92 ? 0.5 : 0
        let gr = cold[0] + (AMBER[0] - cold[0]) * warm
        let gg = cold[1] + (AMBER[1] - cold[1]) * warm
        let gb = cold[2] + (AMBER[2] - cold[2]) * warm
        gr += (ACID[0] - gr) * acid
        gg += (ACID[1] - gg) * acid
        gb += (ACID[2] - gb) * acid
        // Il bagliore tiene un poco del colore della materia che delimita.
        gr = gr * 0.72 + mr * 0.28
        gg = gg * 0.72 + mg * 0.28
        gb = gb * 0.72 + mb * 0.28
        const o = (y * width + x) * 4
        pixels[o] = mr * mass + gr * edge + INDIGO[0] * liana
        pixels[o + 1] = mg * mass + gg * edge + INDIGO[1] * liana
        pixels[o + 2] = mb * mass + gb * edge + INDIGO[2] * liana
        pixels[o + 3] = 255
      }
    }
    ctx.putImageData(image, 0, 0)
  }

  const render = () => {
    rafId = requestAnimationFrame(render)
    if (!ctx || !settings) return
    const now = performance.now()
    const lowPower = settings.lowPowerMode === true
    const frameMs = lowPower ? 1000 / 20 : 1000 / 30
    if (now - lastRenderAt < frameMs) return
    lastRenderAt = now
    const key = `${settings.basePinkColor}|${settings.hotPinkColor}|${lowPower}`
    if (!current || key !== configKey) {
      configKey = key
      size = lowPower ? LOW_SIZE : NORMAL_SIZE
      current = makeMatter(stateIndex)
      next = null
      transitionProgress = 0
      if (!current) return
    }
    const rhythm = rhythmSource?.()
    const position = rhythm?.musicalPosition ?? lastMusicalPosition
    const beatStep = rhythm?.active === true
      ? Math.max(0, Math.min(MAX_BEAT_STEP, position - lastMusicalPosition))
      : 0
    lastMusicalPosition = position
    step(rhythm, beatStep)
    draw(rhythm, now)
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
      canvas.remove()
      current = null
      next = null
      image = null
    },
  }
}
