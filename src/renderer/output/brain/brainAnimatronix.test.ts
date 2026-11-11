import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  ANIMATRONIX_GRAMMARS,
  ANIMATRONIX_HIGH_SALIENCE,
  ANIMATRONIX_MAX_HIGH_SALIENCE_PER_STORY,
  ANIMATRONIX_MAX_PRINCIPAL_GRAMMARS,
  ANIMATRONIX_MAX_TOTAL_MS,
  ANIMATRONIX_MIN_TOTAL_MS,
  AnimatronixClock,
  analyzeAnimatronixRaster,
  applyNestedZoomTargets,
  carryWorldState,
  computeMorphFlow,
  curlFreeFlow,
  downsampleLuma,
  MORPH_FLOW_SIZE,
  FLAT_RASTER_STRUCTURE,
  inertialProgress,
  neutralAnimatronixStructure,
  planAnimatronix,
  scoreAnimatronixGrammars,
  withForcedGrammars,
  ZERO_WORLD_STATE,
  type AnimatronixGrammar,
  type AnimatronixPlan,
  type AnimatronixStructure,
} from './brainAnimatronix'

const W = 48
const H = 48

function grid(fn: (x: number, y: number) => number): Float32Array {
  const g = new Float32Array(W * H)
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g[y * W + x] = fn(x, y)
  return g
}

const corridor = grid((x, y) => (Math.abs(x - 24) > 12 ? ((x + y) % 2) * 0.8 : 0.4))
const layered = grid((_x, y) => (y < 14 ? 0.9 : y > 32 ? ((y * 7) % 3) * 0.3 : 0.5))
const flat = grid(() => 0.5)
const withMass = grid((x, y) => (x > 30 && y > 14 ? 0.06 : 0.7))
const withAnchor = grid((x, y) => {
  const d = Math.hypot(x - 16, y - 16)
  return d < 5 ? ((x + y) % 2) * 0.9 : 0.5
})

describe('ANIMATRONIX analisi spaziale', () => {
  it('riconosce un raster piatto e degrada con ingresso non valido', () => {
    expect(analyzeAnimatronixRaster(flat, W, H).flatness).toBeGreaterThan(0.9)
    expect(analyzeAnimatronixRaster(new Float32Array(0), 0, 0)).toEqual(FLAT_RASTER_STRUCTURE)
  })

  it('vede più asse percorribile nel corridoio che nel piatto', () => {
    expect(analyzeAnimatronixRaster(corridor, W, H).traversalAxis).toBeGreaterThan(
      analyzeAnimatronixRaster(flat, W, H).traversalAxis,
    )
  })

  it('produce piani di profondità e soglie ordinate', () => {
    const s = analyzeAnimatronixRaster(layered, W, H)
    expect(s.depthGrid).toHaveLength(W * H)
    expect(s.planeThresholds[0]).toBeLessThanOrEqual(s.planeThresholds[1])
    expect(s.depthConfidence).toBeGreaterThan(0.2)
  })

  it('isola una massa occludente che tocca il bordo e ne dà direzione e limiti', () => {
    const s = analyzeAnimatronixRaster(withMass, W, H)
    expect(s.massScore).toBeGreaterThan(0.3)
    expect(s.massDir).toBe(-1)
    expect(s.massBounds.x1).toBeGreaterThan(s.massBounds.x0)
    expect(s.massGrid.some((v) => v > 200)).toBe(true)
  })

  it('una scena piatta non ha massa né profondità credibili', () => {
    const s = analyzeAnimatronixRaster(flat, W, H)
    expect(s.massScore).toBe(0)
    expect(scoreAnimatronixGrammars(s)['depth-fracture']).toBe(0)
  })

  it('trova un’ancora locale dove c’è concentrazione di bordo', () => {
    const s = analyzeAnimatronixRaster(withAnchor, W, H)
    expect(s.anchor.score).toBeGreaterThan(0)
  })
})

const allViableOne: AnimatronixStructure = {
  ...neutralAnimatronixStructure(),
  flatness: 0.1,
  depthConfidence: 0.8,
  traversalAxis: 0.8,
  lineCoherence: 0.8,
  massScore: 0.8,
  anchor: { x: 0.4, y: 0.4, score: 0.8 },
}
const allViable: AnimatronixStructure[] = Array.from({ length: 4 }, () => allViableOne)

describe('ANIMATRONIX piano di storia', () => {
  const rich = [corridor, layered, withMass, corridor].map((g) =>
    analyzeAnimatronixRaster(g, W, H),
  )

  it('usa al massimo quattro grammatiche principali e nessun ritorno A → B → A', () => {
    for (const id of ['a', 'b', 'c', 'd', 'e', 'f']) {
      const plan = planAnimatronix({ storyId: id, structures: rich })
      const used = plan.segments.map((s) => s.primary)
      expect(new Set(used).size).toBeLessThanOrEqual(ANIMATRONIX_MAX_PRINCIPAL_GRAMMARS)
      for (let i = 2; i < used.length; i++) {
        const seen = used.slice(0, i - 1)
        if (used[i] !== used[i - 1]) expect(seen).not.toContain(used[i])
      }
    }
  })

  it('dà un evento a ciascuno dei quattro raster, mai la stessa grammatica per tutti', () => {
    for (const id of ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']) {
      const plan = planAnimatronix({ storyId: id, structures: rich })
      expect(plan.segments).toHaveLength(4)
      plan.segments.forEach((s, i) => {
        expect(s.rasterIndex).toBe(i)
        expect(s.transition).not.toBeNull()
      })
      expect(new Set(plan.segments.map((s) => s.primary)).size).toBeGreaterThanOrEqual(2)
    }
  })

  it('una ripetizione porta sempre una seconda grammatica in contaminazione', () => {
    for (const id of ['a', 'b', 'c', 'd', 'e', 'f']) {
      const plan = planAnimatronix({ storyId: id, structures: rich })
      plan.segments.forEach((s, i) => {
        if (i > 0 && plan.segments[i - 1].primary === s.primary) {
          expect(s.secondary).not.toBeNull()
          expect(s.secondary).not.toBe(s.primary)
        }
      })
    }
  })

  it('mai più di due grammatiche ad alta salienza nella stessa storia', () => {
    let cursor = 0
    for (let n = 0; n < 30; n++) {
      const plan = planAnimatronix({ storyId: `hs-${n}`, structures: allViable, cursor })
      const highCount = new Set(
        plan.segments.map((s) => s.primary).filter((g) => ANIMATRONIX_HIGH_SALIENCE.has(g)),
      ).size
      expect(highCount).toBeLessThanOrEqual(ANIMATRONIX_MAX_HIGH_SALIENCE_PER_STORY)
      cursor = plan.nextCursor
    }
  })

  it('un effetto ad alta salienza non si ripete nella storia immediatamente successiva', () => {
    let cursor = 0
    let avoidHighSalience: AnimatronixGrammar[] = []
    for (let n = 0; n < 20; n++) {
      const plan = planAnimatronix({
        storyId: `avoid-${n}`,
        structures: allViable,
        cursor,
        avoidHighSalience,
      })
      const used = new Set(plan.segments.map((s) => s.primary))
      for (const g of avoidHighSalience) expect(used.has(g)).toBe(false)
      cursor = plan.nextCursor
      avoidHighSalience = plan.usedHighSalience
    }
  })

  it('su molte storie usa anche le grammatiche Wave 2', () => {
    let cursor = 0
    let avoidHighSalience: AnimatronixGrammar[] = []
    const seen = new Set<AnimatronixGrammar>()
    for (let n = 0; n < 20; n++) {
      const plan = planAnimatronix({ storyId: `w2-${n}`, structures: allViable, cursor, avoidHighSalience })
      plan.segments.forEach((s) => seen.add(s.primary))
      cursor = plan.nextCursor
      avoidHighSalience = plan.usedHighSalience
    }
    for (const g of ANIMATRONIX_HIGH_SALIENCE) expect(seen.has(g)).toBe(true)
  })

  it('salta una grammatica non praticabile senza fermare la rotazione', () => {
    const noMass = allViable.map((s) => ({ ...s, massScore: 0 }))
    const plan = planAnimatronix({ storyId: 'nm', structures: noMass, cursor: 1 })
    expect(plan.segments.every((s) => s.primary !== 'occlusion-passage')).toBe(true)
    expect(plan.segments).toHaveLength(4)
  })

  it('con struttura ricca dà quattro effetti tutti diversi, uno per immagine', () => {
    let cursor = 0
    for (let n = 0; n < 6; n++) {
      const plan = planAnimatronix({ storyId: `q${n}`, structures: allViable, cursor })
      expect(new Set(plan.segments.map((s) => s.primary)).size).toBe(4)
      cursor = plan.nextCursor
    }
  })

  it('mantiene l’ordine originale dei raster', () => {
    const plan = planAnimatronix({ storyId: 'ord', structures: allViable })
    expect(plan.segments.map((s) => s.rasterIndex)).toEqual([0, 1, 2, 3])
  })

  it('è deterministico e rispetta durata 32–48 s in ogni stato', () => {
    expect(planAnimatronix({ storyId: 'x', structures: rich })).toEqual(
      planAnimatronix({ storyId: 'x', structures: rich }),
    )
    for (const regime of ['unresolved', 'pressurized', 'decompression', 'respiro-alto', 'respiro-profondo'] as const) {
      const plan = planAnimatronix({ storyId: 's', structures: rich, regime })
      expect(plan.totalMs).toBeGreaterThanOrEqual(ANIMATRONIX_MIN_TOTAL_MS)
      expect(plan.totalMs).toBeLessThanOrEqual(ANIMATRONIX_MAX_TOTAL_MS)
      expect(plan.segments.reduce((a, s) => a + s.durationMs, 0)).toBeCloseTo(plan.totalMs, 3)
    }
  })

  it('anche l’ultimo raster ha un evento di uscita, non solo i confini interni', () => {
    const plan = planAnimatronix({ storyId: 'confini', structures: rich })
    expect(plan.segments.every((s) => s.transition !== null)).toBe(true)
  })

  it('senza struttura credibile resta un evento per raster', () => {
    const flats: AnimatronixStructure[] = Array(4).fill(neutralAnimatronixStructure())
    const plan = planAnimatronix({ storyId: 'piatta', structures: flats })
    expect(plan.segments).toHaveLength(4)
    expect(plan.segments.every((s) => s.transition !== null)).toBe(true)
  })

  it('la contaminazione è la grammatica precedente quando cambia', () => {
    const plan = withForcedGrammars(
      planAnimatronix({ storyId: 'c', structures: rich }),
      ['traversal', 'traversal', 'occlusion-passage', 'residual-space'],
    )
    expect(plan.segments[0].secondary).toBeNull()
    expect(plan.segments[1].secondary).toBeNull()
    expect(plan.segments[2].secondary).toBe('traversal')
    expect(plan.segments[3].secondary).toBe('occlusion-passage')
  })

  it('elenca esattamente le undici grammatiche (sei V1 più quattro Wave 2 più hypnotic-zoom)', () => {
    expect([...ANIMATRONIX_GRAMMARS].sort()).toEqual(
      [
        'depth-fracture',
        'focus-inversion',
        'hypnotic-zoom',
        'kinetic-match',
        'occlusion-passage',
        'parallax-collapse',
        'perspective-melt',
        'residual-space',
        'time-crush',
        'traversal',
        'vertigo-lock',
      ],
    )
  })
})

describe('ANIMATRONIX inerzia e orologio', () => {
  const grammars: AnimatronixGrammar[] = ['traversal', 'perspective-melt', 'depth-fracture', 'parallax-collapse']
  const plan = withForcedGrammars(
    planAnimatronix({ storyId: 'clock', structures: Array(4).fill(neutralAnimatronixStructure()) }),
    grammars,
  )

  it('l’inerzia parte e arriva da fermo ed è monotona', () => {
    expect(inertialProgress(0)).toBe(0)
    expect(inertialProgress(1)).toBeCloseTo(1, 6)
    let prev = 0
    for (let i = 1; i <= 50; i++) {
      const v = inertialProgress(i / 50)
      expect(v).toBeGreaterThanOrEqual(prev)
      prev = v
    }
  })

  it('lo stato accumulato non torna mai indietro dentro un raster (irreversibilità)', () => {
    const clock = new AnimatronixClock(plan)
    let prev = ZERO_WORLD_STATE.flight
    let segment = 0
    for (let i = 0; i < 2_000; i++) {
      const f = clock.advance(50, true)
      if (f.segmentIndex !== segment) {
        segment = f.segmentIndex
        prev = f.current.flight
        continue
      }
      expect(f.current.flight).toBeGreaterThanOrEqual(prev - 1e-9)
      prev = f.current.flight
      if (f.done) break
    }
  })

  it('al cambio di raster lo stato è ereditato in parte, non azzerato né identico', () => {
    const carried = carryWorldState({
      flight: 1,
      bend: 1,
      melt: 1,
      fracture: 1,
      collapse: 1,
      camera: 1,
      kinetic: 1,
      vertigo: 1,
      focus: 1,
      zoom: 1,
    })
    for (const value of Object.values(carried)) {
      expect(value).toBeGreaterThan(0)
      expect(value).toBeLessThan(1)
    }
  })

  it('in silenzio decelera a un piano minimo di scorrimento (mai un blocco), alla ripresa riparte da lì', () => {
    const clock = new AnimatronixClock(plan)
    for (let i = 0; i < 100; i++) clock.advance(50, true)
    const before = clock.frame()
    for (let i = 0; i < 400; i++) clock.advance(50, false)
    const frozen = clock.frame()
    expect(frozen.speed).toBeLessThan(0.35)
    expect(frozen.speed).toBeGreaterThan(0.25)
    expect(frozen.elapsedMs - before.elapsedMs).toBeLessThan(8_000)
    const frozenAgain = clock.advance(50, false)
    expect(frozenAgain.current.flight).toBeGreaterThanOrEqual(frozen.current.flight)
    expect(frozenAgain.current.flight - frozen.current.flight).toBeLessThan(0.01)
    const resumed = clock.advance(50, true)
    expect(resumed.elapsedMs).toBeGreaterThanOrEqual(frozen.elapsedMs)
    expect(resumed.done).toBe(false)
  })

  it('completa la fase a segnale attivo e passa per una transizione al confine', () => {
    const clock = new AnimatronixClock(plan)
    let f = clock.frame()
    let sawTransition = false
    for (let i = 0; i < 3_000 && !f.done; i++) {
      f = clock.advance(50, true)
      if (f.transition && f.incoming) sawTransition = true
    }
    expect(f.done).toBe(true)
    expect(f.segmentIndex).toBe(3)
    expect(sawTransition).toBe(true)
  })

  it('l’energia audio modula il metabolismo ma non sceglie la grammatica', () => {
    const quiet = new AnimatronixClock(plan)
    const loud = new AnimatronixClock(plan)
    let a = quiet.frame()
    let b = loud.frame()
    for (let i = 0; i < 150; i++) {
      a = quiet.advance(50, true, 0)
      b = loud.advance(50, true, 1)
    }
    expect(b.current.flight).toBeGreaterThan(a.current.flight)
    expect(b.primary).toBe(a.primary)
  })

  it('con il kick il tempo della fase avanza a spinte sul colpo', () => {
    const clock = new AnimatronixClock(plan)
    // Entra a regime con segnale e aggancio attivi.
    for (let i = 0; i < 100; i++) clock.advance(50, true, 0.5, 0)
    const a = clock.frame().elapsedMs
    clock.advance(50, true, 0.5, 0)
    const between = clock.frame().elapsedMs - a
    const b = clock.frame().elapsedMs
    clock.advance(50, true, 0.5, 1)
    const onKick = clock.frame().elapsedMs - b
    expect(onKick).toBeGreaterThan(between * 3)
  })

  it('senza kick passato il passo resta quello di prima', () => {
    const withKick = new AnimatronixClock(plan)
    const without = new AnimatronixClock(plan)
    for (let i = 0; i < 40; i++) {
      withKick.advance(50, false, 0.5, 1)
      without.advance(50, false, 0.5)
    }
    // In silenzio il kick non spinge: stesso tempo trascorso.
    expect(Math.abs(withKick.frame().elapsedMs - without.frame().elapsedMs)).toBeLessThan(1)
  })

  it('TIME CRUSH è un impulso breve al centro del tratto, non un accumulo', () => {
    const crushPlan = withForcedGrammars(
      planAnimatronix({ storyId: 'crush', structures: allViable }),
      ['time-crush', 'traversal', 'traversal', 'traversal'],
    )
    const clock = new AnimatronixClock(crushPlan)
    let f = clock.frame()
    let sawZero = false
    let sawPeak = false
    let sawFallback = false
    for (let i = 0; i < 400 && f.segmentIndex === 0; i++) {
      f = clock.advance(50, true)
      if (f.crush < 0.05) sawZero = true
      if (f.crush > 0.9) sawPeak = true
      if (sawPeak && f.crush < 0.05) sawFallback = true
    }
    expect(sawZero).toBe(true)
    expect(sawPeak).toBe(true)
    expect(sawFallback).toBe(true)
  })
})

describe('HYPNOTIC ZOOM ANNIDATO', () => {
  const richStructures: AnimatronixStructure[] = [corridor, layered, withMass, corridor].map(
    (g) => analyzeAnimatronixRaster(g, W, H),
  )

  it('forza i primi due segmenti a hypnotic-zoom con bersaglio anchor, lascia il quarto invariato', () => {
    const plan = planAnimatronix({ storyId: 'nested-ok', structures: allViable })
    const result = applyNestedZoomTargets(plan, allViable)
    expect(result.fallbackReason).toBeNull()
    expect(result.targetA).toEqual({ x: allViableOne.anchor.x, y: allViableOne.anchor.y })
    expect(result.targetB).toEqual({ x: allViableOne.anchor.x, y: allViableOne.anchor.y })
    expect(result.plan.segments[0].primary).toBe('hypnotic-zoom')
    expect(result.plan.segments[0].zoomTarget).toBe('anchor')
    expect(result.plan.segments[1].primary).toBe('hypnotic-zoom')
    expect(result.plan.segments[1].zoomTarget).toBe('anchor')
    expect(result.plan.segments[3].zoomTarget).toBeUndefined()
  })

  it('con meno di tre raster non forza nulla e riporta il motivo', () => {
    const plan = planAnimatronix({ storyId: 'nested-short', structures: richStructures.slice(0, 2) })
    const result = applyNestedZoomTargets(plan, richStructures.slice(0, 2))
    expect(result.fallbackReason).not.toBeNull()
    expect(result.targetA).toBeNull()
    expect(result.targetB).toBeNull()
    expect(result.plan).toBe(plan)
  })

  it('senza un dettaglio leggibile su A o B non forza nulla e riporta il motivo', () => {
    const flats = Array(4).fill(neutralAnimatronixStructure()) as AnimatronixStructure[]
    const plan = planAnimatronix({ storyId: 'nested-flat', structures: flats })
    const result = applyNestedZoomTargets(plan, flats)
    expect(result.fallbackReason).not.toBeNull()
    expect(result.plan).toBe(plan)
  })
})

describe('ANIMATRONIX seconda animazione a metà tratto', () => {
  it('ogni segmento ha una seconda animazione diversa dalla principale e dalla successiva', () => {
    for (let n = 0; n < 12; n++) {
      const plan = planAnimatronix({ storyId: `handoff-${n}`, structures: allViable })
      plan.segments.forEach((s, i) => {
        expect(s.handoff).toBeTruthy()
        expect(s.handoff).not.toBe(s.primary)
        if (plan.segments[i + 1]) expect(s.handoff).not.toBe(plan.segments[i + 1].primary)
      })
    }
  })

  it('a metà tratto la seconda animazione accumula stato e la principale cala', () => {
    const plan = withForcedGrammars(
      planAnimatronix({ storyId: 'handoff-clock', structures: allViable }),
      ['traversal', 'depth-fracture', 'parallax-collapse', 'focus-inversion'],
    )
    plan.segments[0].handoff = 'hypnotic-zoom'
    const clock = new AnimatronixClock(plan)
    let f = clock.frame()
    while (f.segmentIndex === 0 && !f.done) f = clock.advance(50, true, 0.5)
    expect(f.current.zoom).toBeGreaterThan(0)
    expect(f.current.flight).toBeGreaterThan(0)
  })

  it('le storie annidate non hanno handoff sui due attraversamenti', () => {
    const plan = planAnimatronix({ storyId: 'handoff-nested', structures: allViable })
    const result = applyNestedZoomTargets(plan, allViable)
    expect(result.plan.segments[0].handoff).toBeNull()
    expect(result.plan.segments[1].handoff).toBeNull()
  })
})

describe('ANIMATRONIX morph a flusso', () => {
  const n = MORPH_FLOW_SIZE
  const blob = (cx: number) => {
    const g = new Float32Array(n * n)
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        g[y * n + x] = Math.hypot(x - cx, y - 16) < 5 ? 0.95 : 0.1 + 0.01 * ((x * 7 + y * 3) % 5)
      }
    }
    return g
  }

  it('una forma che si sposta a destra produce un flusso a destra sulla forma', () => {
    const flow = computeMorphFlow(blob(12), blob(18))
    const i = (16 * n + 12) * 2
    expect(flow[i]).toBeGreaterThan(0.05)
    expect(Math.abs(flow[i + 1])).toBeLessThan(0.05)
  })

  it('immagini identiche non producono spostamento', () => {
    const flow = computeMorphFlow(blob(14), blob(14))
    expect(flow.every((v) => Math.abs(v) < 1e-6)).toBe(true)
  })

  it('il flusso resta entro il massimo e ha due componenti per cella', () => {
    const flow = computeMorphFlow(blob(4), blob(28))
    expect(flow).toHaveLength(n * n * 2)
    expect(Math.max(...flow.map(Math.abs))).toBeLessThanOrEqual(0.22 + 1e-6)
  })

  it('fra raster non correlati il flusso non ha vortici: niente morph a spirale', () => {
    // Due trame pseudo-casuali indipendenti: il block matching trova
    // corrispondenze quasi casuali, che prima diventavano vortici.
    const noise = (seed: number) => {
      const g = new Float32Array(n * n)
      let v = seed
      for (let i = 0; i < g.length; i++) {
        v = (v * 1103515245 + 12345) % 2147483648
        g[i] = v / 2147483648
      }
      return g
    }
    const flow = computeMorphFlow(noise(7), noise(91))
    const fx = (x: number, y: number) => flow[(y * n + x) * 2]
    const fy = (x: number, y: number) => flow[(y * n + x) * 2 + 1]
    let curl = 0
    let grad = 0
    for (let y = 2; y < n - 2; y++) {
      for (let x = 2; x < n - 2; x++) {
        const dFyDx = 0.5 * (fy(x + 1, y) - fy(x - 1, y))
        const dFxDy = 0.5 * (fx(x, y + 1) - fx(x, y - 1))
        const dFxDx = 0.5 * (fx(x + 1, y) - fx(x - 1, y))
        const dFyDy = 0.5 * (fy(x, y + 1) - fy(x, y - 1))
        curl += Math.abs(dFyDx - dFxDy)
        grad += Math.abs(dFxDx) + Math.abs(dFyDy) + Math.abs(dFyDx) + Math.abs(dFxDy)
      }
    }
    expect(curl / (grad + 1e-9)).toBeLessThan(0.05)
  })

  it('curlFreeFlow annulla un vortice puro', () => {
    const fx = new Float32Array(n * n)
    const fy = new Float32Array(n * n)
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const dx = x - 15.5
        const dy = y - 15.5
        const w = Math.exp(-(dx * dx + dy * dy) / 60)
        fx[y * n + x] = -dy * w * 0.01
        fy[y * n + x] = dx * w * 0.01
      }
    }
    const [gx, gy] = curlFreeFlow(fx, fy, n)
    const before = Math.max(...fx.map(Math.abs), ...fy.map(Math.abs))
    const after = Math.max(...gx.map(Math.abs), ...gy.map(Math.abs))
    expect(after).toBeLessThan(before * 0.1)
  })

  it('downsampleLuma media a blocchi', () => {
    const src = new Float32Array(96 * 96).fill(0.5)
    const out = downsampleLuma(src, 96)
    expect(out).toHaveLength(n * n)
    expect(out.every((v) => Math.abs(v - 0.5) < 1e-6)).toBe(true)
  })
})


// PIANO-047: la ripetitività della fase è stata corretta su parametri già
// esistenti (passo del cursore, tabella delle transizioni, eredità dello
// stato, guadagno delle durate). Questi test fissano gli invarianti che ne
// derivano, così una ritaratura futura non li perda per inerzia.
describe('ANIMATRONIX varietà fra storie', () => {
  const variedRasters = [corridor, layered, withMass, corridor].map((g) =>
    analyzeAnimatronixRaster(g, W, H),
  )

  it('le grammatiche di due storie consecutive non si sovrappongono e il confine non si ripete', () => {
    let cursor = 0
    let previous: AnimatronixPlan | null = null
    for (let n = 0; n < 22; n++) {
      const plan = planAnimatronix({ storyId: `rot-${n}`, structures: allViable, cursor })
      if (previous) {
        const shared = plan.principals.filter((g) => previous!.principals.includes(g))
        expect(shared).toEqual([])
        expect(plan.segments[0].primary).not.toBe(
          previous.segments[previous.segments.length - 1].primary,
        )
      }
      previous = plan
      cursor = plan.nextCursor
    }
  })

  it('in undici storie la rotazione passa comunque per tutte le undici grammatiche', () => {
    let cursor = 0
    const seen = new Set<AnimatronixGrammar>()
    for (let n = 0; n < 11; n++) {
      const plan = planAnimatronix({ storyId: `giro-${n}`, structures: allViable, cursor })
      for (const g of plan.principals) seen.add(g)
      cursor = plan.nextCursor
    }
    expect(seen.size).toBe(ANIMATRONIX_GRAMMARS.length)
  })

  it('nessuna transizione copre più di tre grammatiche e la crossfade pura ne copre una sola', () => {
    const base = planAnimatronix({ storyId: 'transizioni', structures: allViable })
    const counts = new Map<string, number>()
    for (const grammar of ANIMATRONIX_GRAMMARS) {
      const forced = withForcedGrammars(base, [grammar, grammar, grammar, grammar])
      const transition = forced.segments[0].transition
      expect(transition).not.toBeNull()
      counts.set(transition as string, (counts.get(transition as string) ?? 0) + 1)
    }
    expect(Math.max(...counts.values())).toBeLessThanOrEqual(3)
    expect(counts.size).toBeGreaterThanOrEqual(5)
    expect(counts.get('residual')).toBe(1)
    expect(counts.get('kinetic')).toBeUndefined()
    expect(counts.get('datamosh')).toBe(2)
  })

  it('i quattro segmenti hanno metro contrastato quando i raster sono diversi', () => {
    const plan = planAnimatronix({ storyId: 'metro', structures: variedRasters })
    const durations = plan.segments.map((s) => s.durationMs)
    expect(Math.max(...durations) / Math.min(...durations)).toBeGreaterThan(1.5)
    expect(plan.segments.reduce((a, s) => a + s.durationMs, 0)).toBeCloseTo(plan.totalMs, 3)
  })

  it('i canali più persistenti non riportano il segmento successivo a stato quasi pieno', () => {
    const carried = carryWorldState({
      flight: 1,
      bend: 1,
      melt: 1,
      fracture: 1,
      collapse: 1,
      camera: 1,
      kinetic: 1,
      vertigo: 1,
      focus: 1,
      zoom: 1,
    })
    for (const value of [carried.zoom, carried.camera, carried.bend]) {
      expect(value).toBeGreaterThan(0)
      expect(value).toBeLessThanOrEqual(0.35)
    }
  })

  it('nessun livello si stacca dalla figura: la sagoma non viaggia e i piani non aprono vuoti', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/renderer/output/brain/brainAnimatronixGl.ts'),
      'utf8',
    )
    // OCCLUSION PASSAGE in posizione: nessun punto d'arrivo fuori quadro,
    // nessuna scala della sagoma, nessun vuoto riempito da uno sfondo scuro.
    expect(source).not.toContain('uMassEnd')
    expect(source).not.toContain('uMassScaleEnd')
    expect(source).not.toContain('darkBeyond')
    expect(source).toContain('massFront')
    // DEPTH FRACTURE: lo scarto fra i piani resta un micro-disallineamento.
    const amp = source.match(/float amp = ([\d.]+) \* F \+ ([\d.]+) \* tr;/)
    expect(amp).not.toBeNull()
    expect(Number(amp?.[1])).toBeLessThanOrEqual(0.03)
    expect(Number(amp?.[2])).toBeLessThanOrEqual(0.03)
  })

  it('lo shader non contiene più alcuna rotazione: il morphing a spirale è ritirato', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/renderer/output/brain/brainAnimatronixGl.ts'),
      'utf8',
    )
    expect(source).not.toMatch(/mat2\(/)
    expect(source).toContain('DATAMOSH')
    expect(source).toContain('hash21')
    expect(source).toContain('datamosh: 5')
  })
})
