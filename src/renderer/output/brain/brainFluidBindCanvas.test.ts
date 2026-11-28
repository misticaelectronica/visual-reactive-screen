import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_SETTINGS } from '@shared/defaults'
import type { BandEnergies } from '@shared/types'
import type { BrainRhythmState } from './brainRhythm'
import type { BrainRendererPluginContext } from './brainRendererPlugin'
import {
  advanceFluidBindState,
  createBrainFluidBindScene,
  createFluidBindState,
  fluidBindHalfWidth,
  fluidBindHash,
  fluidBindMaxBorn,
  fluidBindNeckWidth,
  fluidBindPathEdge,
  fluidBindPulseBump,
  fluidBindPulsePosition,
  fluidBindReach,
  fluidBindStrandGrowth,
  isFluidBindAudible,
  planFluidBindBonds,
  planFluidBindStrands,
  segmentFluidBindRegions,
  type FluidBindInput,
  type FluidBindState,
} from './brainFluidBindCanvas'

const WIDTH = 160
const HEIGHT = 90
const silentBands: BandEnergies = { low: 0, lowMid: 0, mid: 0, high: 0 }
const loudBands: BandEnergies = { low: 0.4, lowMid: 0.3, mid: 0.2, high: 0.15 }

function rhythm(overrides: Partial<BrainRhythmState> = {}): BrainRhythmState {
  return {
    active: true,
    beat: false,
    beatIndex: 0,
    beatPhase: 0,
    musicalPosition: 0,
    beatPulse: 0.8,
    kickEnvelope: 0.8,
    beatDurationMs: 500,
    bandTransients: { ...silentBands },
    ...overrides,
  }
}

type Shape = { kind: 'disc'; x: number; y: number; r: number; color: number[] } |
  { kind: 'rect'; x0: number; y0: number; x1: number; y1: number; color: number[] }

/** Fondo grigio uniforme e forme piene. */
function raster(shapes: Shape[]): Uint8ClampedArray {
  const data = new Uint8ClampedArray(WIDTH * HEIGHT * 4)
  for (let y = 0; y < HEIGHT; y += 1) {
    for (let x = 0; x < WIDTH; x += 1) {
      let color = [120, 120, 120]
      for (const shape of shapes) {
        const inside = shape.kind === 'disc'
          ? (x + 0.5 - shape.x) ** 2 + (y + 0.5 - shape.y) ** 2 <= shape.r ** 2
          : x >= shape.x0 && x < shape.x1 && y >= shape.y0 && y < shape.y1
        if (inside) color = shape.color
      }
      data.set([color[0], color[1], color[2], 255], (y * WIDTH + x) * 4)
    }
  }
  return data
}

const RED = [220, 30, 30]
const BLUE = [30, 40, 220]
const twoDiscs = (): Uint8ClampedArray => raster([
  { kind: 'disc', x: 40, y: 45, r: 12, color: RED },
  { kind: 'disc', x: 100, y: 45, r: 12, color: BLUE },
])

function regionIndexByColor(colors: readonly (readonly number[])[], channel: number): number {
  return colors.findIndex((color) => color[channel] > 180)
}

describe('segmentFluidBindRegions', () => {
  it('riconosce le due masse e lascia il fondo, che tocca i lati del quadro', () => {
    const segmentation = segmentFluidBindRegions(twoDiscs(), WIDTH, HEIGHT)
    expect(segmentation.regions).toHaveLength(2)
    const colors = segmentation.regions.map((region) => region.color)
    expect(regionIndexByColor(colors, 0)).toBeGreaterThanOrEqual(0)
    expect(regionIndexByColor(colors, 2)).toBeGreaterThanOrEqual(0)
    for (const region of segmentation.regions) expect(region.elongation).toBeLessThan(1.5)
  })

  it('scarta le strisce sottili: non hanno una massa da cui far nascere materia', () => {
    const data = raster([
      { kind: 'disc', x: 40, y: 45, r: 12, color: RED },
      { kind: 'rect', x0: 70, y0: 20, x1: 150, y1: 24, color: [30, 200, 60] },
    ])
    const segmentation = segmentFluidBindRegions(data, WIDTH, HEIGHT)
    expect(segmentation.regions.some((region) => region.color[1] > 150)).toBe(false)
  })

  it('è deterministica e su un raster uniforme non trova nulla', () => {
    const first = segmentFluidBindRegions(twoDiscs(), WIDTH, HEIGHT)
    const second = segmentFluidBindRegions(twoDiscs(), WIDTH, HEIGHT)
    expect(second.regions.map((region) => region.cells)).toEqual(first.regions.map((region) => region.cells))
    const flat = new Uint8ClampedArray(WIDTH * HEIGHT * 4).fill(90)
    const empty = segmentFluidBindRegions(flat, WIDTH, HEIGHT)
    expect(empty.regions).toHaveLength(0)
    expect(planFluidBindBonds(empty, 3)).toHaveLength(0)
  })
})

describe('planFluidBindBonds', () => {
  it('lega le due masse attraverso il vuoto, con attacchi sui bordi affacciati', () => {
    const segmentation = segmentFluidBindRegions(twoDiscs(), WIDTH, HEIGHT)
    const bonds = planFluidBindBonds(segmentation, 3, 1)
    expect(bonds).toHaveLength(1)
    const [bond] = bonds
    const a = segmentation.regions[bond.a]
    const b = segmentation.regions[bond.b]
    // Ogni attacco sta fra il centro della propria regione e l'altra regione.
    const between = (attach: number, own: number, other: number) =>
      (attach - own) * (other - own) > 0
    expect(between(bond.attachA.x, a.centroid.x, b.centroid.x)).toBe(true)
    expect(between(bond.attachB.x, b.centroid.x, a.centroid.x)).toBe(true)
    expect(Math.abs(bond.sag)).toBeGreaterThanOrEqual(0.35)
    // Attacchi stabili: dipendono solo dal raster.
    expect(planFluidBindBonds(segmentFluidBindRegions(twoDiscs(), WIDTH, HEIGHT), 3, 1)).toEqual(bonds)
  })

  it('non lega due masse se fra loro c\'è un altro oggetto (un bordo)', () => {
    const data = raster([
      { kind: 'disc', x: 40, y: 45, r: 12, color: RED },
      { kind: 'disc', x: 100, y: 45, r: 12, color: BLUE },
      { kind: 'rect', x0: 66, y0: 30, x1: 74, y1: 60, color: [240, 230, 40] },
    ])
    const segmentation = segmentFluidBindRegions(data, WIDTH, HEIGHT)
    const colors = segmentation.regions.map((region) => region.color)
    const red = colors.findIndex((color) => color[0] > 180 && color[1] < 100)
    const blue = colors.findIndex((color) => color[2] > 180)
    const bonds = planFluidBindBonds(segmentation, 3, 1)
    expect(bonds.some((bond) => (bond.a === red && bond.b === blue) || (bond.a === blue && bond.b === red))).toBe(false)
  })

  it('non lega masse quasi a contatto: sarebbe una goccia, non una relazione', () => {
    const data = raster([
      { kind: 'disc', x: 60, y: 45, r: 12, color: RED },
      { kind: 'disc', x: 87, y: 45, r: 12, color: BLUE },
    ])
    expect(planFluidBindBonds(segmentFluidBindRegions(data, WIDTH, HEIGHT), 3, 1)).toHaveLength(0)
  })

  it('misura il bordo lungo il tragitto: nullo nel vuoto, forte su un ostacolo', () => {
    const clear = segmentFluidBindRegions(twoDiscs(), WIDTH, HEIGHT)
    const [bond] = planFluidBindBonds(clear, 1, 1)
    const cell = (point: { x: number; y: number }) => Math.floor(point.y) * clear.columns + Math.floor(point.x)
    const a = clear.regions[bond.a].component
    const b = clear.regions[bond.b].component
    expect(fluidBindPathEdge(clear, cell(bond.attachA), cell(bond.attachB), a, b)).toBeLessThan(0.02)
    const blocked = segmentFluidBindRegions(raster([
      { kind: 'disc', x: 40, y: 45, r: 12, color: RED },
      { kind: 'disc', x: 100, y: 45, r: 12, color: BLUE },
      { kind: 'rect', x0: 66, y0: 30, x1: 74, y1: 60, color: [240, 230, 40] },
    ]), WIDTH, HEIGHT)
    expect(fluidBindPathEdge(blocked, cell(bond.attachA), cell(bond.attachB), -2, -3)).toBeGreaterThan(0.12)
  })
})

describe('planFluidBindStrands', () => {
  it('fa di un legame un fascio di filamenti, ognuno col suo attacco e il suo tempo', () => {
    const segmentation = segmentFluidBindRegions(twoDiscs(), WIDTH, HEIGHT)
    const [bond] = planFluidBindBonds(segmentation, 3, 1)
    const strands = planFluidBindStrands(segmentation, bond, 5, 1)
    expect(strands.length).toBeGreaterThanOrEqual(3)
    // Il primo è il legame stesso, parte col colpo.
    expect(strands[0].attachA).toEqual(bond.attachA)
    expect(strands[0].delayBeats).toBe(0)
    // Attacchi distinti, tutti sui bordi affacciati.
    const a = segmentation.regions[bond.a]
    const b = segmentation.regions[bond.b]
    const keys = new Set(strands.map((strand) => `${strand.attachA.x},${strand.attachA.y}`))
    expect(keys.size).toBe(strands.length)
    for (const strand of strands) {
      expect((strand.attachA.x - a.centroid.x) * (b.centroid.x - a.centroid.x)).toBeGreaterThan(0)
      expect((strand.attachB.x - b.centroid.x) * (a.centroid.x - b.centroid.x)).toBeGreaterThan(0)
      expect(Math.sign(strand.sag)).toBe(Math.sign(bond.sag))
    }
    // Tempi diversi fra i filamenti secondari.
    const delays = new Set(strands.slice(1).map((strand) => strand.delayBeats.toFixed(3)))
    expect(delays.size).toBe(strands.length - 1)
    for (const strand of strands.slice(1)) expect(strand.delayBeats).toBeGreaterThan(0)
    // Deterministico: dipende solo dal raster e dal seme.
    expect(planFluidBindStrands(segmentation, bond, 5, 1)).toEqual(strands)
  })
})

describe('fluidBindHash', () => {
  it('diffonde bene anche su indici piccoli e sequenziali (0–11)', () => {
    for (const seed of [0, 1, 12_345, 987_654_321]) {
      for (const salt of [7, 31, 37]) {
        const signs = Array.from({ length: 12 }, (_, index) => fluidBindHash(seed, index, salt) < 0.5)
        const below = signs.filter(Boolean).length
        expect(below).toBeGreaterThanOrEqual(2)
        expect(below).toBeLessThanOrEqual(10)
      }
    }
  })
})

function input(overrides: Partial<FluidBindInput> = {}): FluidBindInput {
  return {
    bands: loudBands,
    rhythm: rhythm(),
    elapsedMs: 16,
    audible: true,
    profile: 'dub',
    pressure: null,
    amplitude: 1,
    ...overrides,
  }
}

/** Guida lo stato con un beat ogni 500 ms per `frames` fotogrammi da 16 ms. */
function drive(state: FluidBindState, frames: number, startFrame = 0, extra: Partial<FluidBindInput> = {}): number {
  let frame = startFrame
  for (; frame < startFrame + frames; frame += 1) {
    advanceFluidBindState(state, input({ rhythm: rhythm({ beatIndex: Math.floor((frame * 16) / 500) }), ...extra }))
  }
  return frame
}

describe('advanceFluidBindState', () => {
  it('in silenzio non nasce nulla e non cresce nulla (Check Silenzio)', () => {
    const state = createFluidBindState(1, 2)
    for (let frame = 0; frame < 600; frame += 1) {
      advanceFluidBindState(state, input({
        bands: silentBands,
        audible: false,
        rhythm: rhythm({ active: false, beatIndex: frame, bandTransients: { low: 0, lowMid: 0.5, mid: 0.5, high: 0.5 } }),
      }))
    }
    expect(state.bonds.every((bond) => !bond.born && bond.growth === 0)).toBe(true)
    expect(state.pulseCount).toBe(0)
    expect(state.tremor).toBe(0)
  })

  it('non inventa un beat alla prima lettura; il primo colpo fa nascere il primo legame', () => {
    const state = createFluidBindState(1, 2)
    advanceFluidBindState(state, input({ rhythm: rhythm({ beatIndex: 7 }) }))
    expect(state.eventCount).toBe(0)
    expect(state.bonds[0].born).toBe(false)
    advanceFluidBindState(state, input({ rhythm: rhythm({ beatIndex: 8 }) }))
    expect(state.bonds[0].born).toBe(true)
    expect(state.bonds[1].born).toBe(false)
  })

  it('la musica fa crescere il ponte; il silenzio lo lascia com\'è, senza reset', () => {
    const state = createFluidBindState(1, 1)
    const frame = drive(state, 300)
    const grown = state.bonds[0].growth
    expect(grown).toBeGreaterThan(0.2)
    for (let index = 0; index < 600; index += 1) {
      advanceFluidBindState(state, input({ bands: silentBands, audible: false, rhythm: rhythm({ active: false, beatIndex: frame }) }))
    }
    expect(state.bonds[0].growth).toBe(grown)
    expect(state.bonds[0].born).toBe(true)
  })

  it('più lowMid costruisce la relazione più in fretta', () => {
    const quiet = createFluidBindState(1, 1)
    const busy = createFluidBindState(1, 1)
    drive(quiet, 200, 0, { bands: { ...loudBands, lowMid: 0.02 } })
    drive(busy, 200, 0, { bands: { ...loudBands, lowMid: 0.45 } })
    expect(busy.bonds[0].growth).toBeGreaterThan(quiet.bonds[0].growth)
  })

  it('un colpo muove insieme tutti i filamenti dei legami chiusi, ognuno col suo tempo', () => {
    const state = createFluidBindState(3, 3, 3)
    state.lastBeatIndex = 0
    for (const bond of state.bonds.slice(0, 2)) {
      bond.born = true
      bond.growth = 1
    }
    const timings = state.bonds.map(() => [
      { delayBeats: 0, durationFactor: 1, weight: 1 },
      { delayBeats: 0.2, durationFactor: 0.8, weight: 0.7 },
      { delayBeats: 0.4, durationFactor: 1.3, weight: 0.5 },
    ])
    advanceFluidBindState(state, input({ rhythm: rhythm({ beatIndex: 1 }) }), timings)
    // Stesso evento, tutti i filamenti dei due legami chiusi; il terzo no.
    for (const bond of state.bonds.slice(0, 2)) {
      for (const strand of bond.strands) expect(strand.pulses).toHaveLength(1)
    }
    expect(state.bonds[2].strands.every((strand) => strand.pulses.length === 0)).toBe(true)
    // Il principale parte subito, gli altri dopo il proprio ritardo.
    const [main, second, third] = state.bonds[0].strands
    expect(main.pulses[0].departed).toBe(true)
    expect(second.pulses[0].departed).toBe(false)
    for (let frame = 0; frame < 8; frame += 1) advanceFluidBindState(state, input(), timings)
    expect(second.pulses[0].departed).toBe(true)
    expect(third.pulses[0].departed).toBe(false)
    expect(fluidBindPulsePosition(main.pulses[0])).not.toBeCloseTo(fluidBindPulsePosition(second.pulses[0]), 2)
  })

  it('l\'impulso viaggia da una massa all\'altra e gonfia l\'arrivo, anche se la musica tace', () => {
    const state = createFluidBindState(5, 1)
    state.lastBeatIndex = 0
    state.bonds[0].born = true
    state.bonds[0].growth = 1
    const strand = state.bonds[0].strands[0]
    advanceFluidBindState(state, input({ rhythm: rhythm({ beatIndex: 1 }) }))
    const [pulse] = strand.pulses
    const from = pulse.from
    const to = from === 0 ? 1 : 0
    expect(strand.contraction[from]).toBeGreaterThan(0)
    expect(strand.swell[to]).toBe(0)
    // Silenzio subito dopo il colpo: l'impulso finisce il suo inviluppo.
    let arrived = false
    for (let frame = 0; frame < 120; frame += 1) {
      advanceFluidBindState(state, input({ bands: silentBands, audible: false, rhythm: rhythm({ active: false, beatIndex: 1 }) }))
      arrived ||= strand.swell[to] > 0.2
    }
    expect(arrived).toBe(true)
    expect(strand.pulses).toHaveLength(0)
    // Poi tutto si ferma: due passi di silenzio non cambiano più nulla di visibile.
    for (let frame = 0; frame < 300; frame += 1) {
      advanceFluidBindState(state, input({ bands: silentBands, audible: false, rhythm: rhythm({ active: false, beatIndex: 1 }) }))
    }
    expect(strand.swell[to]).toBeLessThan(0.01)
    expect(strand.stiff).toBeLessThan(0.01)
  })

  it('mid e high sono inviluppi brevi che si assestano', () => {
    const state = createFluidBindState(1, 1)
    advanceFluidBindState(state, input())
    advanceFluidBindState(state, input({ rhythm: rhythm({ bandTransients: { low: 0, lowMid: 0, mid: 0.4, high: 0.3 } }) }))
    expect(state.tremor).toBeGreaterThan(0.3)
    expect(state.spark).toBeGreaterThan(0.2)
    // Senza riarmo il transiente non si ripete.
    const events = state.eventCount
    advanceFluidBindState(state, input({ rhythm: rhythm({ bandTransients: { low: 0, lowMid: 0, mid: 0.4, high: 0.3 } }) }))
    expect(state.eventCount).toBe(events)
    for (let frame = 0; frame < 120; frame += 1) advanceFluidBindState(state, input())
    expect(state.tremor).toBeLessThan(0.01)
    expect(state.spark).toBeLessThan(0.01)
  })

  it('la pressione alta tende i legami e ne permette di più; non accelera gli impulsi', () => {
    expect(fluidBindMaxBorn(3, 0.2)).toBe(2)
    expect(fluidBindMaxBorn(3, 0.9)).toBe(3)
    expect(fluidBindMaxBorn(1, 0.2)).toBe(1)
    const low = createFluidBindState(1, 1)
    const high = createFluidBindState(1, 1)
    drive(low, 600, 0, { pressure: 0.1 })
    drive(high, 600, 0, { pressure: 0.9 })
    expect(high.tension).toBeGreaterThan(low.tension)
    expect(fluidBindNeckWidth(0.3, high.tension, 1)).toBeLessThan(fluidBindNeckWidth(0.3, low.tension, 1))
  })

  it('riconosce il silenzio dal clock ritmico o dall\'energia', () => {
    expect(isFluidBindAudible(silentBands, rhythm())).toBe(false)
    expect(isFluidBindAudible(loudBands, rhythm({ active: false }))).toBe(false)
    expect(isFluidBindAudible(loudBands, rhythm())).toBe(true)
  })
})

describe('forma del ponte', () => {
  it('pieno agli attacchi, stretto al collo, simmetrico', () => {
    expect(fluidBindHalfWidth(0, 10, 2)).toBeCloseTo(10)
    expect(fluidBindHalfWidth(1, 10, 2)).toBeCloseTo(10)
    expect(fluidBindHalfWidth(0.5, 10, 2)).toBeCloseTo(2)
    expect(fluidBindHalfWidth(0.2, 10, 2)).toBeCloseTo(fluidBindHalfWidth(0.8, 10, 2))
  })

  it('il low ispessisce il collo', () => {
    expect(fluidBindNeckWidth(0.5, 0.5, 1)).toBeGreaterThan(fluidBindNeckWidth(0, 0.5, 1))
  })

  it('il bordo si attiva prima che la materia parta; i due capi si incontrano a metà', () => {
    expect(fluidBindReach(0.1)).toBe(0)
    expect(fluidBindReach(0.5)).toBeGreaterThan(0)
    expect(fluidBindReach(1)).toBeCloseTo(0.5)
  })

  it('il gonfiore dell\'impulso sta dove si trova l\'impulso', () => {
    const pulse = { from: 0 as const, strength: 1, elapsedMs: 250, delayMs: 0, durationMs: 500, departed: true, arrived: false }
    const position = fluidBindPulsePosition(pulse)
    expect(position).toBeCloseTo(0.5)
    expect(fluidBindPulseBump(position, pulse)).toBeGreaterThan(fluidBindPulseBump(position + 0.2, pulse))
    const back = { ...pulse, from: 1 as const, elapsedMs: 50 }
    expect(fluidBindPulsePosition(back)).toBeGreaterThan(0.9)
    // Prima del proprio ritardo un filamento non porta nulla.
    const waiting = { ...pulse, elapsedMs: 100, delayMs: 200, departed: false }
    expect(fluidBindPulseBump(0, waiting)).toBe(0)
  })

  it('la materia di un filamento in ritardo arriva dopo, ma tutti chiudono insieme', () => {
    expect(fluidBindStrandGrowth(0.5, 0)).toBe(0.5)
    expect(fluidBindStrandGrowth(0.5, 0.4)).toBeLessThan(0.5)
    expect(fluidBindStrandGrowth(1, 0.4)).toBe(1)
    expect(fluidBindStrandGrowth(0, 0.4)).toBe(0)
  })
})

describe('createBrainFluidBindScene', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
  })

  function mockCanvas(source: Uint8ClampedArray): { drawImage: ReturnType<typeof vi.fn> } {
    const drawImage = vi.fn()
    const noop = vi.fn()
    const fakeContext = {
      drawImage,
      getImageData: (_x: number, _y: number, width: number, height: number) => {
        const data = new Uint8ClampedArray(width * height * 4)
        for (let y = 0; y < height; y += 1) {
          for (let x = 0; x < width; x += 1) {
            const from = (Math.floor((y * HEIGHT) / height) * WIDTH + Math.floor((x * WIDTH) / width)) * 4
            data.set(source.subarray(from, from + 4), (y * width + x) * 4)
          }
        }
        return { data }
      },
      createImageData: (width: number, height: number) => ({ data: new Uint8ClampedArray(width * height * 4) }),
      createLinearGradient: () => ({ addColorStop: noop }),
      createRadialGradient: () => ({ addColorStop: noop }),
      fillRect: noop,
      putImageData: noop,
      setTransform: noop,
      beginPath: noop,
      moveTo: noop,
      lineTo: noop,
      arc: noop,
      fill: noop,
      stroke: noop,
      strokeStyle: '#000',
      fillStyle: '#000',
      lineWidth: 1,
      lineCap: 'butt',
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
    }
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      fakeContext as unknown as CanvasRenderingContext2D,
    )
    vi.stubGlobal('createImageBitmap', async () => ({ width: WIDTH, height: HEIGHT, close: vi.fn() }))
    return { drawImage }
  }

  function context(raster: Blob, frameId = 'fluid-bind-test'): BrainRendererPluginContext {
    return {
      container: document.createElement('div'),
      scene: { frameId },
      raster,
      palette: [],
      printMode: 'serigraph',
      getImageSources: () => [],
      getVectorScene: async () => ({ frameId }),
      frameEnergy: 0,
      frameIndex: 0,
      frameCount: 4,
    } as unknown as BrainRendererPluginContext
  }

  const settings = { ...DEFAULT_SETTINGS, lowPowerMode: false, motionProfile: 'dub' as const, softMode: false }

  it('si prepara, resta fermo in silenzio, si lega con la musica e ricorda il legame', async () => {
    const { drawImage } = mockCanvas(twoDiscs())
    const blob = new Blob(['fluid-bind'])
    const scene = createBrainFluidBindScene(context(blob))
    scene.update(silentBands, settings, 0, rhythm({ active: false }))
    await vi.waitFor(() => expect(scene.isReady?.()).toBe(true))
    expect(scene.hasFailed?.()).toBe(false)
    expect(scene.element.dataset.fluidBindBonds?.split(';')).toHaveLength(1)
    // Un fascio, non un filo solo.
    expect(Number(scene.element.dataset.fluidBindBonds?.split('x').pop())).toBeGreaterThanOrEqual(3)

    let time = 16
    for (let frame = 0; frame < 300; frame += 1) {
      scene.update(silentBands, settings, time, rhythm({ active: false, beatIndex: frame }))
      time += 16
    }
    // Il raster copiato alla preparazione e una composizione iniziale, poi
    // immobilità: il silenzio non ridisegna.
    expect(drawImage.mock.calls.length).toBeLessThanOrEqual(2)
    expect(scene.element.dataset.fluidBindGrowth).toBe('0.00')

    for (let frame = 0; frame < 600; frame += 1) {
      scene.update(loudBands, settings, time, rhythm({ beatIndex: Math.floor(frame / 30) + 1 }))
      time += 16
    }
    expect(drawImage.mock.calls.length).toBeGreaterThan(10)
    const grown = Number(scene.element.dataset.fluidBindGrowth)
    expect(grown).toBeGreaterThan(0.2)

    // Silenzio: dopo l'assestamento non si ridisegna più nulla.
    for (let frame = 0; frame < 200; frame += 1) {
      scene.update(silentBands, settings, time, rhythm({ active: false, beatIndex: 0 }))
      time += 16
    }
    const settled = drawImage.mock.calls.length
    for (let frame = 0; frame < 300; frame += 1) {
      scene.update(silentBands, settings, time, rhythm({ active: false, beatIndex: 0 }))
      time += 16
    }
    expect(drawImage.mock.calls.length).toBe(settled)
    scene.destroy()

    // Una nuova istanza sullo stesso raster riprende il legame dov'era.
    const again = createBrainFluidBindScene(context(blob))
    again.update(silentBands, settings, time, rhythm({ active: false }))
    await vi.waitFor(() => expect(again.isReady?.()).toBe(true))
    again.update(silentBands, settings, time + 100, rhythm({ active: false }))
    expect(Number(again.element.dataset.fluidBindGrowth)).toBeCloseTo(grown, 2)
    again.destroy()
  })

  it('senza due masse separate da un vuoto dichiara il fallimento all\'host', async () => {
    mockCanvas(new Uint8ClampedArray(WIDTH * HEIGHT * 4).fill(90))
    const scene = createBrainFluidBindScene(context(new Blob(['flat'])))
    scene.update(loudBands, settings, 0, rhythm())
    await vi.waitFor(() => expect(scene.hasFailed?.()).toBe(true))
    expect(scene.isReady?.()).toBe(false)
    scene.destroy()
  })
})
