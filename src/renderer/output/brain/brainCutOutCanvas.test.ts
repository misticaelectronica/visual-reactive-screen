import { afterEach, describe, expect, it, vi } from 'vitest'
import { DEFAULT_SETTINGS } from '@shared/defaults'
import type { BrainRhythmState } from './brainRhythm'
import type { BrainRendererPluginContext } from './brainRendererPlugin'
import {
  advanceCutOutAnimator,
  buildCutOutAlpha,
  CUT_OUT_FLUID_ALPHA,
  cutOutContourPoints,
  cutOutFluidEnvelope,
  cutOutFluidDurationMs,
  cutOutHueDegrees,
  cutOutSlimeColor,
  CUT_OUT_FILAMENT_ALPHA,
  isCutOutSkinPixel,
  createBrainCutOutScene,
  createCutOutAnimatorState,
  cutOutGestureDurationMs,
  detectCutOutEvents,
  fillCutOutGrid,
  isCutOutAudible,
  sampleCutOutPose,
  segmentCutOutElements,
  type CutOutAdvanceOptions,
  type CutOutElementShape,
} from './brainCutOutCanvas'

const WIDTH = 160
const HEIGHT = 90
const silentBands = { low: 0, lowMid: 0, mid: 0, high: 0 }
const loudBands = { low: 0.5, lowMid: 0.4, mid: 0.3, high: 0.2 }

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
    bandTransients: silentBands,
    ...overrides,
  }
}

/** Fondo grigio, un disco rosso al centro e un'ellisse blu allungata e inclinata. */
function syntheticRaster(withRectangle = false): Uint8ClampedArray {
  const data = new Uint8ClampedArray(WIDTH * HEIGHT * 4)
  for (let y = 0; y < HEIGHT; y += 1) {
    for (let x = 0; x < WIDTH; x += 1) {
      const pixel = (y * WIDTH + x) * 4
      let color = [120, 120, 120]
      if ((x + 0.5 - 80) ** 2 + (y + 0.5 - 45) ** 2 <= 14 ** 2) color = [220, 30, 30]
      // Ellisse inclinata di 30°: sulla griglia grossa non riempie il suo riquadro.
      const u = (x + 0.5 - 35) * 0.866 + (y + 0.5 - 68) * 0.5
      const v = -(x + 0.5 - 35) * 0.5 + (y + 0.5 - 68) * 0.866
      if ((u / 16) ** 2 + (v / 3.5) ** 2 <= 1) color = [30, 40, 220]
      if (withRectangle && x >= 118 && x < 140 && y >= 20 && y < 40) color = [30, 200, 60]
      data[pixel] = color[0]
      data[pixel + 1] = color[1]
      data[pixel + 2] = color[2]
      data[pixel + 3] = 255
    }
  }
  return data
}

function slideElement(band: CutOutElementShape['band']): CutOutElementShape {
  return {
    cells: [0],
    area: 0.05,
    centroid: { x: 1, y: 1 },
    pivot: { x: 1, y: 1 },
    axis: { x: 1, y: 0 },
    elongation: 1,
    joint: 'slide',
    band,
    color: [0, 0, 0],
  }
}

const options: CutOutAdvanceOptions = {
  audible: true,
  allowNewGesture: true,
  profile: 'techno',
  beatDurationMs: 500,
  amplitudeScale: 1,
}

describe('segmentCutOutElements', () => {
  it('ritaglia gli elementi contrastati e lascia lo sfondo alla lastra', () => {
    const segmentation = segmentCutOutElements(syntheticRaster(), WIDTH, HEIGHT, 5)
    expect(segmentation.elements).toHaveLength(2)
    for (const element of segmentation.elements) {
      expect(element.area).toBeLessThanOrEqual(0.14)
    }
    const [disc, bar] = segmentation.elements
    expect(disc.color[0]).toBeGreaterThan(200)
    expect(disc.band).toBe('low')
    expect(bar.color[2]).toBeGreaterThan(200)
    expect(bar.band).not.toBe('low')
    expect(bar.elongation).toBeGreaterThan(disc.elongation)
  })

  it('non ritaglia forme costruite: un rettangolo pieno resta nella lastra', () => {
    const segmentation = segmentCutOutElements(syntheticRaster(true), WIDTH, HEIGHT, 5)
    expect(segmentation.elements).toHaveLength(2)
    expect(segmentation.elements.some((element) => element.color[1] > 150)).toBe(false)
  })

  it('non ritaglia zone attaccate al bordo del quadro', () => {
    const data = syntheticRaster()
    for (let y = 60; y < HEIGHT; y += 1) {
      for (let x = 100; x < 130; x += 1) {
        if ((x - 115) ** 2 + (y - HEIGHT) ** 2 > 20 ** 2) continue
        data.set([240, 220, 20], (y * WIDTH + x) * 4)
      }
    }
    const segmentation = segmentCutOutElements(data, WIDTH, HEIGHT, 5)
    expect(segmentation.elements.some((element) => element.color[2] < 60 && element.color[0] > 200 &&
      element.color[1] > 180)).toBe(false)
  })

  it('è deterministico: stesso raster, stessi elementi', () => {
    const first = segmentCutOutElements(syntheticRaster(), WIDTH, HEIGHT, 5)
    const second = segmentCutOutElements(syntheticRaster(), WIDTH, HEIGHT, 5)
    expect(second.elements.map((element) => element.cells)).toEqual(
      first.elements.map((element) => element.cells),
    )
  })

  it('su un raster uniforme non trova nulla da ritagliare', () => {
    const flat = new Uint8ClampedArray(WIDTH * HEIGHT * 4).fill(90)
    expect(segmentCutOutElements(flat, WIDTH, HEIGHT, 5).elements).toHaveLength(0)
  })
})

describe('buildCutOutAlpha', () => {
  it('è pieno dentro l\'elemento e vuoto lontano da esso', () => {
    const data = syntheticRaster()
    const segmentation = segmentCutOutElements(data, WIDTH, HEIGHT, 5)
    const alpha = buildCutOutAlpha(data, WIDTH, HEIGHT, segmentation, segmentation.elements[0])
    expect(alpha[45 * WIDTH + 80]).toBe(255)
    expect(alpha[10 * WIDTH + 10]).toBe(0)
    // Il contorno segue il raster: lontano dal disco è vuoto.
    expect(alpha[45 * WIDTH + 104]).toBe(0)
  })

  it('il contorno è sfumato su più pixel (disp. 2026-11-15)', () => {
    const data = syntheticRaster()
    const segmentation = segmentCutOutElements(data, WIDTH, HEIGHT, 5)
    const alpha = buildCutOutAlpha(data, WIDTH, HEIGHT, segmentation, segmentation.elements[0])
    // Disco di raggio 14 centrato in x=80: lungo il raggio orizzontale il
    // passaggio da pieno a vuoto attraversa più valori intermedi.
    const graded = [88, 90, 92, 94, 96, 98].map((x) => alpha[45 * WIDTH + x])
    expect(graded.filter((value) => value > 0 && value < 255).length).toBeGreaterThanOrEqual(4)
    for (let i = 1; i < graded.length; i += 1) expect(graded[i]).toBeLessThanOrEqual(graded[i - 1])
  })
})

describe('niente movimenti sui visi (disp. 2026-11-15)', () => {
  it('riconosce la pelle e non i colori pieni', () => {
    expect(isCutOutSkinPixel(224, 172, 140)).toBe(true)
    expect(isCutOutSkinPixel(141, 85, 36)).toBe(true)
    expect(isCutOutSkinPixel(220, 30, 30)).toBe(false)
    expect(isCutOutSkinPixel(120, 120, 120)).toBe(false)
    expect(isCutOutSkinPixel(30, 40, 220)).toBe(false)
  })

  it('un volto e gli occhi dentro non diventano elementi mobili', () => {
    const data = syntheticRaster()
    for (let y = 0; y < HEIGHT; y += 1) {
      for (let x = 0; x < WIDTH; x += 1) {
        const pixel = (y * WIDTH + x) * 4
        const inFace = ((x + 0.5 - 125) / 13) ** 2 + ((y + 0.5 - 40) / 17) ** 2 <= 1
        const inEye = (x + 0.5 - 120) ** 2 + (y + 0.5 - 36) ** 2 <= 9 || (x + 0.5 - 130) ** 2 + (y + 0.5 - 36) ** 2 <= 9
        const color = inEye ? [20, 20, 30] : inFace ? [224, 172, 140] : null
        if (color) data.set([...color, 255], pixel)
      }
    }
    const segmentation = segmentCutOutElements(data, WIDTH, HEIGHT, 5)
    // Il disco rosso resta ritagliabile, il volto e gli occhi no.
    expect(segmentation.elements.some((element) => element.color[0] > 200 && element.color[1] < 60)).toBe(true)
    for (const element of segmentation.elements) {
      const x = element.centroid.x * (WIDTH / segmentation.columns)
      expect(x < 108 || x > 142).toBe(true)
    }
  })
})

describe('fillCutOutGrid', () => {
  it('ricostruisce le celle ignote con il colore delle vicine', () => {
    const colors = new Float32Array(3 * 3 * 3).fill(100)
    colors.set([255, 0, 0], 4 * 3)
    const unknown = new Uint8Array(9)
    unknown[4] = 1
    const filled = fillCutOutGrid(colors, unknown, 3, 3)
    expect(filled[12]).toBeCloseTo(100)
    expect(filled[13]).toBeCloseTo(100)
  })
})

describe('detectCutOutEvents', () => {
  it('non inventa un beat alla prima lettura, poi segnala ogni cambio di beat', () => {
    const state = createCutOutAnimatorState(1, 1)
    expect(detectCutOutEvents(state, rhythm({ beatIndex: 4 }))).toEqual([])
    expect(detectCutOutEvents(state, rhythm({ beatIndex: 4 }))).toEqual([])
    expect(detectCutOutEvents(state, rhythm({ beatIndex: 5, beatPhase: 0.2 }))).toEqual([
      { band: 'low', strength: 0.8, lateMs: 100 },
    ])
  })

  it('un gesto letto in ritardo parte già avanzato del ritardo', () => {
    const state = createCutOutAnimatorState(3, 1)
    const elements = [slideElement('low')]
    let guard = 0
    while (state.gestures.length === 0 && guard < 200) {
      advanceCutOutAnimator(state, elements, [{ band: 'low', strength: 1, lateMs: 60 }], 0, options)
      guard += 1
    }
    expect(state.gestures[0].elapsedMs).toBe(60)
  })

  it('un transiente produce un solo evento finché non si riarma', () => {
    const state = createCutOutAnimatorState(1, 1)
    const high = rhythm({ bandTransients: { low: 0, lowMid: 0, mid: 0, high: 0.6 } })
    expect(detectCutOutEvents(state, high).map((event) => event.band)).toEqual(['high'])
    expect(detectCutOutEvents(state, high)).toEqual([])
    detectCutOutEvents(state, rhythm())
    expect(detectCutOutEvents(state, high).map((event) => event.band)).toEqual(['high'])
  })
})

describe('advanceCutOutAnimator', () => {
  it('in silenzio non avanza nulla (Check Silenzio)', () => {
    const state = createCutOutAnimatorState(1, 1)
    const elements = [slideElement('low')]
    for (let index = 0; index < 200; index += 1) {
      advanceCutOutAnimator(state, elements, [{ band: 'low', strength: 1 }], 16, {
        ...options,
        audible: false,
      })
    }
    expect(state.gestures).toHaveLength(0)
    expect(state.eventCounter).toBe(0)
    expect(state.poses[0]).toEqual({ dx: 0, dy: 0, rotation: 0, scale: 1 })
  })

  it('ogni beat fa scattare subito la posa e la alterna da un lato all\'altro', () => {
    const elements = [slideElement('low'), slideElement('low')]
    const state = createCutOutAnimatorState(7, 2)
    const sides: number[] = []
    for (let beat = 0; beat < 6; beat += 1) {
      advanceCutOutAnimator(state, elements, [{ band: 'low', strength: 1 }], 16, options)
      // Secco: al frame successivo la posa è già quella nuova.
      advanceCutOutAnimator(state, elements, [], 16, options)
      expect(state.gestures).toHaveLength(0)
      sides.push(Math.sign(state.poses[0].dx))
    }
    expect(state.gestureCount).toBe(6)
    // L'elemento 0 si sposta e torna dall'altra parte: fluttua, non deriva.
    expect(new Set(sides.filter((side) => side !== 0)).size).toBe(2)
  })

  it('un beat muove al massimo maxConcurrent elementi diversi, mai tutti', () => {
    const elements = Array.from({ length: 6 }, () => slideElement('low'))
    const state = createCutOutAnimatorState(9, 6)
    advanceCutOutAnimator(state, elements, [{ band: 'low', strength: 1 }], 0, {
      ...options,
      maxConcurrent: 3,
    })
    const moving = state.gestures.map((gesture) => gesture.element)
    expect(moving).toHaveLength(3)
    expect(new Set(moving).size).toBe(3)
    const two = [slideElement('low'), slideElement('low')]
    const small = createCutOutAnimatorState(9, 2)
    advanceCutOutAnimator(small, two, [{ band: 'low', strength: 1 }], 0, { ...options, maxConcurrent: 3 })
    expect(small.gestures).toHaveLength(1)
  })

  it('nessun beat va perso; i transienti dei dettagli restano selettivi', () => {
    const elements = [slideElement('low'), slideElement('high')]
    const state = createCutOutAnimatorState(3, 2)
    let detail = 0
    for (let beat = 0; beat < 200; beat += 1) {
      const before = state.gestureCount
      advanceCutOutAnimator(state, elements, [{ band: 'low', strength: 1 }], 0, options)
      expect(state.gestureCount).toBe(before + 1)
      advanceCutOutAnimator(state, elements, [], 10_000, options)
      const beforeDetail = state.gestureCount
      advanceCutOutAnimator(state, elements, [{ band: 'high', strength: 1 }], 0, options)
      if (state.gestureCount > beforeDetail) detail += 1
      advanceCutOutAnimator(state, elements, [], 10_000, options)
    }
    expect(detail).toBeGreaterThan(40)
    expect(detail).toBeLessThan(160)
  })

  it('gli eventi di una banda muovono solo gli elementi di quella banda', () => {
    const elements = [slideElement('low'), slideElement('high')]
    const state = createCutOutAnimatorState(5, 2)
    for (let beat = 0; beat < 200; beat += 1) {
      advanceCutOutAnimator(state, elements, [{ band: 'high', strength: 1 }], 0, options)
      for (const gesture of state.gestures) expect(gesture.element).toBe(1)
      advanceCutOutAnimator(state, elements, [], 10_000, options)
    }
  })

  it('non apre gesti quando non sono ammessi', () => {
    const elements = [slideElement('low')]
    const state = createCutOutAnimatorState(3, 1)
    for (let beat = 0; beat < 100; beat += 1) {
      advanceCutOutAnimator(state, elements, [{ band: 'low', strength: 1 }], 10_000, {
        ...options,
        allowNewGesture: false,
      })
    }
    expect(state.gestures).toHaveLength(0)
  })

  it('l\'ampiezza resta entro i limiti del movimento minimo', () => {
    const elements = [slideElement('low')]
    const state = createCutOutAnimatorState(11, 1)
    for (let beat = 0; beat < 600; beat += 1) {
      advanceCutOutAnimator(state, elements, [{ band: 'low', strength: 1 }], 0, options)
      advanceCutOutAnimator(state, elements, [], 10_000, options)
      const pose = state.poses[0]
      expect(Math.hypot(pose.dx, pose.dy)).toBeLessThanOrEqual(0.0351)
      // Nessuna variazione di scala (si leggeva come zoom).
      expect(pose.scale).toBe(1)
    }
  })
})

describe('sampleCutOutPose', () => {
  it('avanza a passi (limited animation)', () => {
    const state = createCutOutAnimatorState(1, 1)
    state.gestures = [{
      element: 0,
      from: { dx: 0, dy: 0, rotation: 0, scale: 1 },
      to: { dx: 0.01, dy: 0, rotation: 0, scale: 1 },
      elapsedMs: 100,
      durationMs: 500,
    }]
    const stepped = sampleCutOutPose(state, 0, 1000 / 12)
    state.gestures[0].elapsedMs = 110
    expect(sampleCutOutPose(state, 0, 1000 / 12)).toEqual(stepped)
    expect(sampleCutOutPose(state, 0).dx).toBeGreaterThan(stepped.dx)
  })
})

describe('colata di colore fra contorno vecchio e nuovo', () => {
  it('nasce invisibile: nessun lampo sul colpo', () => {
    expect(cutOutFluidEnvelope(0).alpha).toBe(0)
    expect(cutOutFluidEnvelope(0.1).alpha).toBeLessThan(cutOutFluidEnvelope(0.35).alpha)
    expect(cutOutFluidEnvelope(0.35).alpha).toBeLessThanOrEqual(CUT_OUT_FLUID_ALPHA)
    expect(cutOutFluidEnvelope(1).alpha).toBe(0)
  })

  it('i filamenti restano tesi, poi rientrano nel pezzo assottigliandosi', () => {
    expect(cutOutFluidEnvelope(0.3).retract).toBe(0)
    expect(cutOutFluidEnvelope(0.8).retract).toBeGreaterThan(0)
    expect(cutOutFluidEnvelope(0.99).retract).toBeGreaterThan(0.9)
    expect(cutOutFluidEnvelope(0.8).thickness).toBeLessThan(cutOutFluidEnvelope(0.2).thickness)
  })

  it('lo slime è opaco al culmine e nasce comunque invisibile', () => {
    expect(cutOutFluidEnvelope(0).filamentAlpha).toBe(0)
    expect(cutOutFluidEnvelope(0.35).filamentAlpha).toBeGreaterThan(0.9)
    expect(cutOutFluidEnvelope(0.35).filamentAlpha).toBeLessThanOrEqual(CUT_OUT_FILAMENT_ALPHA)
  })

  it('lo slime porta la tinta dominante della zona a saturazione piena', () => {
    // Un marrone spento (tinta ~30°) diventa un arancio pieno.
    expect(cutOutSlimeColor([120, 90, 60], 0, 50)).toBe('hsl(30, 100%, 50%)')
    expect(cutOutSlimeColor([0, 0, 255], -300, 78)).toBe('hsl(300, 100%, 78%)')
  })

  it('i capi dei filamenti stanno sul contorno del pezzo, tutto attorno', () => {
    const data = syntheticRaster()
    const segmentation = segmentCutOutElements(data, WIDTH, HEIGHT, 5)
    const alpha = buildCutOutAlpha(data, WIDTH, HEIGHT, segmentation, segmentation.elements[0])
    const points = cutOutContourPoints(alpha, WIDTH, HEIGHT, 16)
    expect(points.length).toBeGreaterThanOrEqual(12)
    for (const point of points) {
      // Disco di raggio 14 in (80, 45): il contorno sta sul bordo del disco.
      const distance = Math.hypot(point.x - 80, point.y - 45)
      expect(distance).toBeGreaterThan(10)
      expect(distance).toBeLessThan(18)
    }
    expect(points.some((point) => point.x < 75)).toBe(true)
    expect(points.some((point) => point.x > 85)).toBe(true)
  })

  it('lenta come una colla, più lunga in ambient', () => {
    expect(cutOutFluidDurationMs('dub', 500)).toBe(900)
    expect(cutOutFluidDurationMs('ambient', 500)).toBeGreaterThan(cutOutFluidDurationMs('techno', 500))
    expect(cutOutFluidDurationMs('techno', 100)).toBeGreaterThanOrEqual(600)
  })

  it('tinta del colore dell\'elemento', () => {
    expect(cutOutHueDegrees([255, 0, 0])).toBe(0)
    expect(cutOutHueDegrees([0, 255, 0])).toBe(120)
    expect(cutOutHueDegrees([0, 0, 255])).toBe(240)
  })
})

describe('tempo e udibilità', () => {
  it('il gesto è uno scatto istantaneo', () => {
    // Secco: nessuna transizione visibile, in ogni profilo.
    expect(cutOutGestureDurationMs('techno', 500)).toBe(1)
    expect(cutOutGestureDurationMs('ambient', 2_000)).toBe(1)
  })

  it('il silenzio è riconosciuto', () => {
    expect(isCutOutAudible(silentBands, rhythm())).toBe(false)
    expect(isCutOutAudible(loudBands, rhythm({ active: false }))).toBe(false)
    expect(isCutOutAudible(loudBands, rhythm())).toBe(true)
  })
})

describe('createBrainCutOutScene', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  function mockCanvas(): { drawImage: ReturnType<typeof vi.fn> } {
    const raster = syntheticRaster()
    const drawImage = vi.fn()
    const fakeContext = {
      drawImage,
      // Il raster sintetico è 160×90: lo si ricampiona alla risoluzione chiesta.
      getImageData: (_x: number, _y: number, width: number, height: number) => {
        const data = new Uint8ClampedArray(width * height * 4)
        for (let y = 0; y < height; y += 1) {
          for (let x = 0; x < width; x += 1) {
            const source = (Math.floor((y * HEIGHT) / height) * WIDTH + Math.floor((x * WIDTH) / width)) * 4
            data.set(raster.subarray(source, source + 4), (y * width + x) * 4)
          }
        }
        return { data }
      },
      createImageData: (width: number, height: number) => ({
        data: new Uint8ClampedArray(width * height * 4),
      }),
      putImageData: vi.fn(),
      fillRect: vi.fn(),
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      quadraticCurveTo: vi.fn(),
      stroke: vi.fn(),
      strokeStyle: '#000',
      lineWidth: 1,
      lineCap: 'butt',
      fillStyle: '#000',
      setTransform: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      scale: vi.fn(),
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
    }
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      fakeContext as unknown as CanvasRenderingContext2D,
    )
    vi.stubGlobal('createImageBitmap', async () => ({ width: WIDTH, height: HEIGHT, close: vi.fn() }))
    return { drawImage }
  }

  function context(): BrainRendererPluginContext {
    return {
      container: document.createElement('div'),
      scene: { frameId: 'cut-out-test' },
      raster: new Blob(['cut-out']),
      palette: [],
      printMode: 'serigraph',
      getImageSources: () => [],
      getVectorScene: async () => ({ frameId: 'cut-out-test' }),
      frameEnergy: 0,
      frameIndex: 0,
      frameCount: 4,
    } as unknown as BrainRendererPluginContext
  }

  it('si prepara, resta fermo in silenzio e si anima solo con la musica', async () => {
    const { drawImage } = mockCanvas()
    const settings = { ...DEFAULT_SETTINGS, lowPowerMode: false, motionProfile: 'techno' as const }
    const scene = createBrainCutOutScene(context())
    scene.update(silentBands, settings, 0, rhythm({ active: false }))
    await vi.waitFor(() => expect(scene.isReady?.()).toBe(true))
    expect(scene.hasFailed?.()).toBe(false)

    let time = 16
    for (let frame = 0; frame < 300; frame += 1) {
      scene.update(silentBands, settings, time, rhythm({ active: false, beatIndex: frame }))
      time += 16
    }
    const drawsInSilence = drawImage.mock.calls.length
    // Una sola composizione iniziale (lastra + elementi), poi immobilità.
    expect(drawsInSilence).toBeLessThanOrEqual(1 + 5)

    let gestured = false
    for (let frame = 0; frame < 2_000 && !gestured; frame += 1) {
      scene.update(loudBands, settings, time, rhythm({ beatIndex: Math.floor(frame / 30) }))
      time += 16
      gestured = scene.element.dataset.cutOutGesture !== undefined &&
        scene.element.dataset.cutOutGesture !== 'still'
    }
    expect(gestured).toBe(true)
    expect(drawImage.mock.calls.length).toBeGreaterThan(drawsInSilence)
    scene.destroy()
  })
})
