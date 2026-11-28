import { describe, expect, it, vi } from 'vitest'
import type { DreamStory } from '@shared/brain/brainTypes'
import type { ImageRenderMode, PsychedelImageGenerator } from './psychedelImageGenerator'
import {
  containsExplicitImageContent,
  Psichedel,
  downgradeModeUnderPressure,
} from './psichedel'

function buildStory(): DreamStory {
  return {
    id: 'story-1',
    title: 'Storia di prova',
    synopsis: 'Sinossi di prova',
    bridge: null,
    continuityPhrase: null,
    palette: ['#000000', '#111111', '#222222', '#333333', '#444444'],
    sourcePhrases: ['una frase di prova'],
    invariant: 'una radice d’argento',
    frames: [
      {
        id: 'frame-1',
        title: 'Apertura',
        description: 'Descrizione di prova',
        visualIntent: 'intento di prova',
        energy: 0.5,
        durationMs: 14_000,
      },
    ],
  }
}

function createRecordingGenerator(): PsychedelImageGenerator & { modes: ImageRenderMode[] } {
  const modes: ImageRenderMode[] = []
  return {
    modes,
    async generate(_prompt, _seed, mode = 'standard') {
      modes.push(mode)
      return { blob: new Blob(['raster']), durationMs: 5, model: 'fake-model' }
    },
    async release() {},
    destroy() {},
  }
}

describe('downgradeModeUnderPressure', () => {
  it('scala di un livello verso il modo più leggero disponibile', () => {
    expect(downgradeModeUnderPressure('high-quality')).toBe('standard')
    expect(downgradeModeUnderPressure('enhanced')).toBe('standard')
    expect(downgradeModeUnderPressure('standard')).toBe('interlude')
    expect(downgradeModeUnderPressure('interlude')).toBe('interlude')
  })
})

describe('Psichedel — semaforo prima del carico GPU', () => {
  it('attende la Promise di onImageGenerationState(true) prima di chiamare il generatore', async () => {
    const order: string[] = []
    const generator: PsychedelImageGenerator = {
      async generate() {
        order.push('generate')
        return { blob: new Blob(['raster']), durationMs: 5, model: 'fake-model' }
      },
      async release() {},
      destroy() {},
    }
    const psichedel = new Psichedel(
      generator,
      undefined,
      undefined,
      async (active) => {
        if (!active) return
        order.push('arm-start')
        await new Promise<void>((resolve) => setTimeout(resolve, 0))
        order.push('arm-end')
      },
    )

    await psichedel.generate(buildStory())

    expect(order).toEqual(['arm-start', 'arm-end', 'generate'])
  })
})

describe('Psichedel — riduzione sotto pressione reale', () => {
  it('usa il modo pianificato quando non c’è pressione', async () => {
    const generator = createRecordingGenerator()
    const psichedel = new Psichedel(generator)

    await psichedel.generate(buildStory(), Number.POSITIVE_INFINITY, undefined, () => false)

    // Storia di un solo fotogramma: `deriveOneiricPhase` lo tratta come eco
    // (fase finale), profilo 'enhanced'.
    expect(generator.modes).toEqual(['enhanced'])
  })

  it('declassa il modo quando il segnale di pressione reale è attivo', async () => {
    const generator = createRecordingGenerator()
    const psichedel = new Psichedel(generator)

    await psichedel.generate(buildStory(), Number.POSITIVE_INFINITY, undefined, () => true)

    expect(generator.modes).toEqual(['standard'])
  })
})

describe('Psichedel — blocco immagini esplicite d’emergenza', () => {
  it('blocca azioni esplicite senza ereditare i falsi positivi della protezione bambini', () => {
    expect(containsExplicitImageContent('Two consenting adults have sex on a bed.')).toBe(true)
    expect(containsExplicitImageContent('Her fingers rest on the piano keys.')).toBe(false)
    expect(containsExplicitImageContent('They share intimacy and pleasure.')).toBe(false)
    expect(containsExplicitImageContent('Two people cross a bridge at sunrise.')).toBe(false)
  })

  it('con il blocco acceso non chiama il generatore e consegna il fallback neutro', async () => {
    const story = buildStory()
    story.frames[0].imagePrompt = 'Two consenting adults have sex on a bed.'
    const generator = createRecordingGenerator()
    const generationState = vi.fn()

    const scenes = await new Psichedel(
      generator,
      undefined,
      undefined,
      generationState,
    ).generate(
      story,
      Number.POSITIVE_INFINITY,
      undefined,
      undefined,
      true,
      true,
    )

    expect(generator.modes).toEqual([])
    expect(generationState).not.toHaveBeenCalled()
    expect(scenes).toHaveLength(1)
    expect(scenes[0].raster).toBeUndefined()
    expect(scenes[0].svg).toContain('#050005')
  })

  it('con il blocco spento genera anche i prompt espliciti', async () => {
    const story = buildStory()
    story.frames[0].imagePrompt = 'Two consenting adults have sex on a bed.'
    const generator = createRecordingGenerator()

    await new Psichedel(generator).generate(story)

    expect(generator.modes).toEqual(['enhanced'])
  })

  it('con il blocco acceso continua a generare i prompt non espliciti', async () => {
    const generator = createRecordingGenerator()

    await new Psichedel(generator).generate(
      buildStory(),
      Number.POSITIVE_INFINITY,
      undefined,
      undefined,
      true,
      true,
    )

    expect(generator.modes).toEqual(['enhanced'])
  })
})

describe('Psichedel — seconda passata sui volti (PIANO-063)', () => {
  function createFaceGenerator(faceCount: number, refineError?: Error) {
    const calls: string[] = []
    const generator: PsychedelImageGenerator = {
      async generate() {
        calls.push('generate')
        return { blob: new Blob(['raster']), durationMs: 5, faceCount }
      },
      async refineFaces(blob) {
        calls.push('refine')
        if (refineError) throw refineError
        expect(await blob.text()).toBe('raster')
        return { blob: new Blob(['rifinito']), durationMs: 7, faceCount }
      },
      async release() {},
      destroy() {},
    }
    return { generator, calls }
  }

  function countingScheduler(order: string[]) {
    return {
      async run<T>(task: () => Promise<T>): Promise<T> {
        order.push('permesso')
        return task()
      },
    }
  }

  it('chiede la passata come inferenza separata e manda in scena solo il raster rifinito', async () => {
    const { generator, calls } = createFaceGenerator(1)
    const order: string[] = []
    const ready: Blob[] = []
    const psichedel = new Psichedel(
      generator, undefined, undefined, undefined, countingScheduler(order),
    )
    const scenes = await psichedel.generate(
      buildStory(), Number.POSITIVE_INFINITY, (scene) => { if (scene.raster) ready.push(scene.raster) },
    )
    expect(calls).toEqual(['generate', 'refine'])
    expect(order).toEqual(['permesso', 'permesso'])
    expect(await scenes[0].raster?.text()).toBe('rifinito')
    expect(await Promise.all(ready.map((blob) => blob.text()))).toEqual(['rifinito'])
  })

  it('senza volti non occupa un secondo turno dello scheduler', async () => {
    const { generator, calls } = createFaceGenerator(0)
    const order: string[] = []
    const psichedel = new Psichedel(
      generator, undefined, undefined, undefined, countingScheduler(order),
    )
    await psichedel.generate(buildStory())
    expect(calls).toEqual(['generate'])
    expect(order).toEqual(['permesso'])
  })

  it('con la deadline vicina salta la passata e tiene il raster', async () => {
    const { generator, calls } = createFaceGenerator(2)
    const psichedel = new Psichedel(generator)
    const scenes = await psichedel.generate(buildStory(), performance.now() + 10_000)
    expect(calls).toEqual(['generate'])
    expect(await scenes[0].raster?.text()).toBe('raster')
  })

  it('se la passata fallisce tiene il raster non rifinito', async () => {
    const { generator, calls } = createFaceGenerator(1, new Error('GPU occupata'))
    const psichedel = new Psichedel(generator)
    const scenes = await psichedel.generate(buildStory())
    expect(calls).toEqual(['generate', 'refine'])
    expect(await scenes[0].raster?.text()).toBe('raster')
  })
})

describe('Psichedel — deadline senza storie di una sola immagine', () => {
  function storyOfFour(): DreamStory {
    const story = buildStory()
    return {
      ...story,
      frames: [0, 1, 2, 3].map((index) => ({ ...story.frames[0], id: `frame-${index + 1}` })),
    }
  }

  function slowGenerator(delayMs: number): PsychedelImageGenerator & { calls: number } {
    const generator = {
      calls: 0,
      async generate() {
        generator.calls += 1
        const name = `raster-${generator.calls}`
        await new Promise<void>((resolve) => setTimeout(resolve, delayMs))
        return { blob: new Blob([name]), durationMs: delayMs, model: 'fake-model' }
      },
      async release() {},
      destroy() {},
    }
    return generator
  }

  const rasterNames = async (scenes: { raster?: Blob }[]) =>
    Promise.all(scenes.map((scene) => scene.raster?.text()))

  it('con una sola immagine pronta a deadline scaduta continua a generare: niente copie', async () => {
    const generator = slowGenerator(15)
    const scenes = await new Psichedel(generator).generate(storyOfFour(), performance.now() + 5)
    expect(generator.calls).toBe(2)
    // Dalla seconda immagine vera in poi si alterna, non si ripete l'ultima.
    expect(await rasterNames(scenes)).toEqual(['raster-1', 'raster-2', 'raster-1', 'raster-2'])
  })

  it('senza deadline genera tutte le immagini', async () => {
    const generator = slowGenerator(1)
    const scenes = await new Psichedel(generator).generate(storyOfFour())
    expect(new Set(await rasterNames(scenes)).size).toBe(4)
  })
})
