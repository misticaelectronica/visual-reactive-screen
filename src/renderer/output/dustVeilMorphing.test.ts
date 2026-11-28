import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '@shared/defaults'
import { buildMorphingInterludeDeck, buildMorphingRotationCandidates, pickMorphingRotationCandidate } from '@shared/morphingRotation'
import { isMorphingAlgorithm, isMorphingAlgorithmEnabled } from '@shared/types'
import {
  advanceDustVeilPhase,
  createDustVeilEngine,
  createDustVeilMorphingCanvas,
  DUST_VEIL_LOW_SIZE,
  DUST_VEIL_VARIANTS,
  dustVeilReveal,
  dustVeilTiming,
  nextDustVeilVariant,
  type DustVeilInput,
  type DustVeilState,
  type DustVeilVariant,
} from './dustVeilMorphingCanvas'

const SIZE = DUST_VEIL_LOW_SIZE
const music = (overrides: Partial<DustVeilInput> = {}): DustVeilInput => ({
  beatStep: 0.1,
  musical: true,
  beat: false,
  beatPulse: 0,
  bands: { low: 0.5, lowMid: 0.4, mid: 0.3, high: 0.2 },
  profile: 'techno',
  ...overrides,
})
const silence: DustVeilInput = music({ beatStep: 0, musical: false, bands: { low: 0, lowMid: 0, mid: 0, high: 0 } })

function frame(engine: ReturnType<typeof createDustVeilEngine>): Uint8ClampedArray {
  const pixels = new Uint8ClampedArray(SIZE.width * SIZE.height * 4)
  engine.render(pixels)
  return pixels
}

function litShare(pixels: Uint8ClampedArray): number {
  let lit = 0
  for (let o = 0; o < pixels.length; o += 4) if (pixels[o] + pixels[o + 1] + pixels[o + 2] > 24) lit += 1
  return lit / (pixels.length / 4)
}

function meanAbsDiff(a: Uint8ClampedArray, b: Uint8ClampedArray): number {
  let sum = 0
  for (let i = 0; i < a.length; i += 4) sum += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2])
  return sum / (a.length / 4)
}

describe('DUST VEIL (PIANO-069)', () => {
  it('è un algoritmo di Morphing valido, attivo e in rotazione', () => {
    expect(isMorphingAlgorithm('dust-veil')).toBe(true)
    expect(isMorphingAlgorithmEnabled('dust-veil')).toBe(true)
    expect(buildMorphingRotationCandidates().map((candidate) => candidate.id)).toContain('dust-veil:default')
    const current = { id: 'liquid:ritual-drift', label: '', algorithm: 'liquid' as const }
    const picked = new Set<string>()
    for (let roll = 0; roll < 200; roll += 1) {
      picked.add(pickMorphingRotationCandidate(current, false, () => (roll + 0.5) / 200).algorithm)
    }
    expect(picked.has('dust-veil')).toBe(true)
  })

  it('non estende l’interludio 80/20 deprecato (DEP-001)', () => {
    const deck = buildMorphingInterludeDeck({ id: 'none', label: '', algorithm: 'none' }, () => 0.7)
    expect(deck.some((candidate) => candidate.algorithm === 'dust-veil')).toBe(false)
  })

  it('i quattro stati si succedono senza tornare alla latenza, il silenzio li ferma', () => {
    const timing = dustVeilTiming('dub')
    let phase = { state: 'latenza' as DustVeilState, beats: 0 }
    const seen: DustVeilState[] = [phase.state]
    let rebirths = 0
    for (let beat = 0; beat < 200; beat += 1) {
      const result = advanceDustVeilPhase(phase, 0.5, timing)
      if (result.rebirth) rebirths += 1
      if (result.phase.state !== phase.state) seen.push(result.phase.state)
      phase = result.phase
    }
    expect(seen.slice(0, 5)).toEqual(['latenza', 'emersione', 'tensione', 'disgregazione', 'tensione'])
    expect(seen.lastIndexOf('latenza')).toBe(0)
    expect(seen.lastIndexOf('emersione')).toBe(1)
    expect(rebirths).toBeGreaterThan(1)
    expect(advanceDustVeilPhase(phase, 0, timing).phase).toEqual(phase)
    expect(dustVeilTiming('techno').tensionBeats).toBeLessThan(dustVeilTiming('ambient').tensionBeats)
  })

  it('la rivelazione è continua fra gli stati e mai piena nella latenza', () => {
    expect(dustVeilReveal('latenza', 0)).toBeLessThan(0.2)
    expect(dustVeilReveal('emersione', 0)).toBeCloseTo(dustVeilReveal('latenza', 1))
    expect(dustVeilReveal('emersione', 1)).toBeCloseTo(dustVeilReveal('tensione', 0))
    expect(dustVeilReveal('disgregazione', 0)).toBeCloseTo(1)
  })

  it('le varianti non si ripetono di seguito e sono tutte raggiungibili', () => {
    const reached = new Set<DustVeilVariant>()
    for (const previous of DUST_VEIL_VARIANTS) {
      for (let roll = 0; roll < 1; roll += 0.05) {
        const variant = nextDustVeilVariant(previous, roll)
        expect(variant).not.toBe(previous)
        reached.add(variant)
      }
    }
    expect(reached.size).toBe(4)
  })

  it('nel silenzio la materia resta visibile e ferma', () => {
    const engine = createDustVeilEngine(SIZE, 3)
    for (let i = 0; i < 400; i += 1) engine.step(music())
    const before = frame(engine)
    expect(litShare(before)).toBeGreaterThan(0.01)
    for (let i = 0; i < 30; i += 1) engine.step(silence)
    const after = frame(engine)
    expect(meanAbsDiff(before, after)).toBeLessThan(2)
  })

  it('il nero resta dominante, anche in tensione piena con basso forte', () => {
    const engine = createDustVeilEngine(SIZE, 5)
    let maxLit = 0
    for (let i = 0; i < 900; i += 1) {
      engine.step(music({ bands: { low: 0.9, lowMid: 0.6, mid: 0.5, high: 0.4 }, beat: i % 5 === 0, beatPulse: 1 }))
      if (i % 60 === 0) maxLit = Math.max(maxLit, litShare(frame(engine)))
    }
    expect(maxLit).toBeGreaterThan(0.03)
    expect(maxLit).toBeLessThan(0.5)
  })

  it('la disgregazione alimenta la configurazione successiva senza stacchi', () => {
    const engine = createDustVeilEngine(SIZE, 11)
    let previous = frame(engine)
    const jumps: number[] = []
    let wasDisgregating = false
    let rebirths = 0
    for (let i = 0; i < 1600 && rebirths < 2; i += 1) {
      engine.step(music())
      const pixels = frame(engine)
      const jump = meanAbsDiff(previous, pixels)
      if (wasDisgregating && engine.state === 'tensione') {
        rebirths += 1
        // Il frame della rinascita non è più brusco del tremore dei frame vicini.
        const nearby = jumps.slice(-4)
        const ordinary = nearby.reduce((sum, value) => sum + value, 0) / nearby.length
        expect(jump).toBeLessThan(ordinary * 1.4 + 1)
      }
      jumps.push(jump)
      wasDisgregating = engine.state === 'disgregazione'
      previous = pixels
    }
    expect(rebirths).toBe(2)
  })

  it('si crea e si distrugge pulendo il canvas', () => {
    const container = document.createElement('div')
    const controller = createDustVeilMorphingCanvas(container)
    controller.updateState({ settings: DEFAULT_SETTINGS } as never)
    controller.setOpacity(0.5)
    expect(container.querySelector('canvas')).not.toBeNull()
    controller.destroy()
    expect(container.querySelector('canvas')).toBeNull()
  })
})
