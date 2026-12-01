import { describe, expect, it } from 'vitest'
import {
  ONDE_LONG_BEATS,
  ONDE_MEDIUM_BEATS,
  ONDE_MIN_BOUNDARY_GAP,
  ONDE_SHORT_BEATS,
  ONDE_VARIANTS,
  ONDE_VARIANT_PARAMS,
  avoidCoincidence,
  createOndeEngine,
  ondeBreathEnvelope,
  type OndeEngine,
  type OndeStepInput,
  type OndeVariantId,
} from './ondeGravitazionaliEngine'

const DT = 1 / 30
const BPM = 124

type Driver = { engine: OndeEngine; position: number }

function driver(seed = 7): Driver {
  return { engine: createOndeEngine({ seed }), position: 0 }
}

function musicFrame(d: Driver, bands: Partial<OndeStepInput['bands']> = {}, bpm = BPM): void {
  const before = Math.floor(d.position)
  const beats = (bpm / 60) * DT
  d.position += beats
  const beat = Math.floor(d.position) !== before
  d.engine.step({
    dt: DT,
    beatStep: beats,
    musicalPosition: d.position,
    musical: true,
    beat,
    beatPulse: Math.max(0, 1 - (d.position % 1) * 3),
    bands: { low: 0.6, lowMid: 0.5, mid: 0.4, high: 0.3, ...bands },
    pressure: 0.7,
    profile: 'dub',
  })
}

function silentFrame(d: Driver): void {
  d.engine.step({
    dt: DT,
    beatStep: 0,
    musicalPosition: d.position,
    musical: false,
    beat: false,
    beatPulse: 0,
    bands: { low: 0, lowMid: 0, mid: 0, high: 0 },
    pressure: null,
    profile: 'dub',
  })
}

function seconds(d: Driver, s: number, frame: (d: Driver) => void): void {
  for (let i = 0; i < Math.round(s / DT); i += 1) frame(d)
}

const GEOMETRY_KEYS = ['throat', 'mouth', 'farOpen', 'profileExp', 'rings', 'ringQ', 'ellipticity', 'wing', 'twist', 'bend', 'slip', 'depth'] as const

describe('Onde Gravitazionali — motore', () => {
  it('raggiunge tutte e sei le configurazioni, mai la stessa due volte di seguito', () => {
    const d = driver(3)
    const seen = new Set<OndeVariantId>([d.engine.variant])
    let previous = d.engine.variant
    let changes = 0
    // ~40 minuti a 124 BPM.
    seconds(d, 2400, (x) => {
      musicFrame(x)
      if (x.engine.variant !== previous) {
        changes += 1
        previous = x.engine.variant
        seen.add(previous)
      }
    })
    expect(seen.size).toBe(ONDE_VARIANTS.length)
    expect(changes).toBeGreaterThan(10)
  })

  it('passa fra le configurazioni senza discontinuità e senza reset', () => {
    const d = driver(5)
    const ranges = Object.fromEntries(
      GEOMETRY_KEYS.map((key) => {
        const values = ONDE_VARIANTS.map((id) => ONDE_VARIANT_PARAMS[id][key])
        return [key, Math.max(1e-6, Math.max(...values) - Math.min(...values))]
      }),
    ) as Record<(typeof GEOMETRY_KEYS)[number], number>
    let prev = { ...d.engine.state }
    let worst = 0
    seconds(d, 1800, (x) => {
      musicFrame(x)
      for (const key of ['throat', 'mouth', 'farOpen', 'depth', 'ellipticity', 'bend'] as const) {
        worst = Math.max(worst, Math.abs(x.engine.state[key] - prev[key]) / ranges[key])
      }
      const weights = Object.values(x.engine.variantWeights).reduce((a, b) => a + b, 0)
      expect(weights).toBeCloseTo(1, 5)
      prev = { ...x.engine.state }
    })
    // Nessun frame sposta un parametro strutturale di più dell'1% della sua escursione.
    expect(worst).toBeLessThan(0.01)
  })

  it('le tre scale restano nei loro intervalli e non ripartono insieme', () => {
    const d = driver(11)
    let last = d.engine.boundaries
    const starts = { short: [] as number[], medium: [] as number[], long: [] as number[] }
    seconds(d, 1800, (x) => {
      musicFrame(x)
      const now = x.engine.boundaries
      for (const key of ['short', 'medium', 'long'] as const) {
        if (now[key] !== last[key]) starts[key].push(last[key])
      }
      last = now
    })
    const durations = (list: number[]) => list.slice(1).map((value, index) => value - list[index])
    for (const value of durations(starts.short)) {
      expect(value).toBeGreaterThanOrEqual(ONDE_SHORT_BEATS.min - 0.1)
      expect(value).toBeLessThanOrEqual(ONDE_SHORT_BEATS.max + ONDE_MIN_BOUNDARY_GAP * 12 + 0.1)
    }
    for (const value of durations(starts.medium)) {
      expect(value).toBeGreaterThanOrEqual(ONDE_MEDIUM_BEATS.min - 0.1)
      expect(value).toBeLessThanOrEqual(ONDE_MEDIUM_BEATS.max + ONDE_MIN_BOUNDARY_GAP * 12 + 0.1)
    }
    for (const value of durations(starts.long)) {
      expect(value).toBeGreaterThanOrEqual(ONDE_LONG_BEATS.min - 0.1)
      expect(value).toBeLessThanOrEqual(ONDE_LONG_BEATS.max + ONDE_MIN_BOUNDARY_GAP * 12 + 0.1)
    }
    // Ogni confine lungo è lontano da quelli delle altre scale.
    for (const boundary of starts.long) {
      for (const other of [...starts.medium, ...starts.short]) {
        expect(Math.abs(other - boundary)).toBeGreaterThanOrEqual(ONDE_MIN_BOUNDARY_GAP - 1e-9)
      }
    }
    expect(starts.long.length).toBeGreaterThan(3)
  })

  it('avoidCoincidence sposta un confine troppo vicino', () => {
    expect(avoidCoincidence(10, [10.2])).toBeGreaterThanOrEqual(10.2 + ONDE_MIN_BOUNDARY_GAP - 1e-9)
    expect(avoidCoincidence(10, [20])).toBe(10)
  })

  it('il low comprime davvero il campo: le onde si addensano e la storia si contrae', () => {
    const strong = driver(9)
    const weak = driver(9)
    seconds(strong, 8, (x) => musicFrame(x, { low: 0.95 }))
    seconds(weak, 8, (x) => musicFrame(x, { low: 0.05 }))
    expect(strong.engine.state.ringQ).toBeLessThan(weak.engine.state.ringQ - 0.08)
    const comp = (e: OndeEngine) => e.history[0] / 255
    expect(comp(strong.engine)).toBeGreaterThan(comp(weak.engine) + 0.3)
  })

  it('la respirazione è nulla sull’imboccatura vicina: il quadro non si scala', () => {
    expect(ondeBreathEnvelope(0)).toBe(1)
    expect(ondeBreathEnvelope(0.95)).toBe(0)
    expect(ondeBreathEnvelope(1)).toBe(0)
    for (let a = 0; a < 1; a += 0.01) {
      expect(ondeBreathEnvelope(a + 0.01)).toBeLessThanOrEqual(ondeBreathEnvelope(a) + 1e-12)
    }
  })

  it('la musica governa l’attraversamento; il battito accelera senza stacchi', () => {
    const d = driver(13)
    seconds(d, 10, (x) => musicFrame(x))
    const playing = d.engine.state.travelSpeed
    expect(playing).toBeGreaterThan(0.4)
    let prev = d.engine.state.travelSpeed
    let worst = 0
    seconds(d, 10, (x) => {
      musicFrame(x)
      worst = Math.max(worst, Math.abs(x.engine.state.travelSpeed - prev))
      prev = x.engine.state.travelSpeed
    })
    // Variazione per frame contenuta rispetto alla velocità di regime.
    expect(worst).toBeLessThan(playing * 0.25)
  })

  it('nel silenzio sospende l’attraversamento e conserva la configurazione', () => {
    const d = driver(17)
    seconds(d, 30, (x) => musicFrame(x))
    const variantBefore = d.engine.variant
    seconds(d, 40, silentFrame)
    const weightsBefore = { ...d.engine.variantWeights }
    expect(d.engine.state.travelSpeed).toBeLessThan(0.01)
    expect(d.engine.lifeRate).toBeLessThan(0.05)
    expect(d.engine.state.sparkle).toBeLessThan(1e-6)
    expect(d.engine.state.brightness).toBeGreaterThan(0.2)
    const throat = d.engine.state.throat
    const phase = d.engine.state.travelPhase
    const history = Array.from(d.engine.history)
    seconds(d, 10, silentFrame)
    // Movimento geometrico quasi nullo, nessun beat simulato.
    expect(Math.abs(d.engine.state.throat - throat)).toBeLessThan(0.01)
    expect(Math.abs(d.engine.state.travelPhase - phase)).toBeLessThan(0.05)
    expect(Array.from(d.engine.history)).toEqual(history)
    expect(d.engine.variant).toBe(variantBefore)
    for (const id of ONDE_VARIANTS) expect(Math.abs(d.engine.variantWeights[id] - weightsBefore[id])).toBeLessThan(0.01)
  })

  it('alla ripresa continua dallo stato raggiunto, senza reset', () => {
    const d = driver(19)
    seconds(d, 20, (x) => musicFrame(x))
    seconds(d, 20, silentFrame)
    const clock = d.engine.lifeClock
    const phase = d.engine.state.travelPhase
    const variant = d.engine.variant
    musicFrame(d)
    expect(d.engine.lifeClock).toBeGreaterThanOrEqual(clock)
    expect(d.engine.lifeClock - clock).toBeLessThan(0.2)
    expect(Math.abs(d.engine.state.travelPhase - phase)).toBeLessThan(0.1)
    expect(d.engine.variant).toBe(variant)
  })

  it('le tinte delle ali restano lievi e la sesta configurazione è laterale', () => {
    for (const id of ONDE_VARIANTS) {
      expect(ONDE_VARIANT_PARAMS[id].farTint).toBeLessThanOrEqual(0.15)
      expect(ONDE_VARIANT_PARAMS[id].nearTint).toBeLessThanOrEqual(0.15)
      expect(ONDE_VARIANT_PARAMS[id].side).toBe(id === 'doppia-imboccatura' ? 1 : 0)
    }
  })

  it('la disposizione laterale arriva e se ne va per gradi', () => {
    const d = driver(23)
    let prev = d.engine.state.side
    let worst = 0
    let reached = false
    seconds(d, 3600, (x) => {
      musicFrame(x)
      worst = Math.max(worst, Math.abs(x.engine.state.side - prev))
      prev = x.engine.state.side
      if (x.engine.state.side > 0.99) reached = true
    })
    expect(reached).toBe(true)
    expect(worst).toBeLessThan(0.01)
  })
})
