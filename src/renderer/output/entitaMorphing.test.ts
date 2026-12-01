import { describe, expect, it } from 'vitest'
import {
  ENTITA_LATTICE_LOW,
  ENTITA_MAX_COUNT,
  ENTITA_MIN_COUNT,
  ENTITA_MAX_EXTENT,
  ENTITA_MIN_EXTENT,
  createEntitaEngine,
  entitaIsVisible,
  type EntitaEngine,
  type EntitaStepInput,
} from './entitaEngine'

const DT = 1 / 30
const BPM = 124
const BEATS_PER_FRAME = (BPM / 60) * DT

type Driver = { engine: EntitaEngine; position: number; frame: number }

function driver(seed = 11, initialCount?: number): Driver {
  return {
    engine: createEntitaEngine({ lattice: ENTITA_LATTICE_LOW, seed, aspect: 16 / 9, initialCount }),
    position: 0,
    frame: 0,
  }
}

function musicFrame(d: Driver, bands: Partial<EntitaStepInput['bands']> = {}, dt = DT): void {
  const before = Math.floor(d.position)
  const beats = (BPM / 60) * dt
  d.position += beats
  d.engine.step({
    dt,
    beatStep: beats,
    musicalPosition: d.position,
    musical: true,
    beat: Math.floor(d.position) !== before,
    bands: { low: 0.7, lowMid: 0.5, mid: 0.4, high: 0.3, ...bands },
    pressure: 0.7,
    profile: 'dub',
    aspect: 16 / 9,
  })
  d.frame += 1
}

function silentFrame(d: Driver): void {
  d.engine.step({
    dt: DT,
    beatStep: 0,
    musicalPosition: d.position,
    musical: false,
    beat: false,
    bands: { low: 0, lowMid: 0, mid: 0, high: 0 },
    pressure: null,
    profile: 'dub',
    aspect: 16 / 9,
  })
  d.frame += 1
}

function speedOf(d: Driver): number {
  return Math.max(...d.engine.bodies.map((b) => Math.hypot(b.velocity.x, b.velocity.y, b.velocity.z)))
}

function meanLight(light: Float32Array): number {
  let sum = 0
  for (let i = 0; i < light.length; i += 1) sum += light[i]
  return sum / light.length
}

describe('ENTITÀ — motore', () => {
  it('l’estensione effettiva resta fra 40% e 180% anche con musica estrema', () => {
    const d = driver(3)
    let min = Infinity
    let max = -Infinity
    for (let i = 0; i < 30 * 90; i += 1) {
      const t = i / 30
      musicFrame(d, { low: (Math.sin(t * 3) + 1) / 2, lowMid: (Math.cos(t * 1.7) + 1) / 2, mid: 1, high: 1 })
      for (const body of d.engine.bodies) {
        min = Math.min(min, body.extent)
        max = Math.max(max, body.extent)
      }
    }
    expect(min).toBeGreaterThanOrEqual(ENTITA_MIN_EXTENT - 1e-6)
    expect(max).toBeLessThanOrEqual(ENTITA_MAX_EXTENT + 1e-6)
    // Le metamorfosi attraversano davvero l'intervallo, non restano ferme.
    expect(max - min).toBeGreaterThan(0.3)
  }, 60000)

  it('le entità presenti sono sempre due (disp. Capo Supremo 2026-11-28)', () => {
    const counts = new Set<number>()
    for (const seed of [1, 2, 3, 4]) {
      const d = driver(seed)
      for (let i = 0; i < 10 * 300; i += 1) {
        musicFrame(d, {}, 0.1)
        const count = d.engine.count
        expect(count).toBeGreaterThanOrEqual(ENTITA_MIN_COUNT)
        expect(count).toBeLessThanOrEqual(ENTITA_MAX_COUNT)
        counts.add(count)
      }
    }
    expect([...counts]).toEqual([2])
  }, 60000)

  it('un’entità esce di scena solo quando è già fuori dal campo visivo', () => {
    const d = driver(9, 3)
    let previous = new Map<number, { x: number; y: number; z: number }>()
    for (let i = 0; i < 10 * 400; i += 1) {
      musicFrame(d, {}, 0.1)
      const ids = new Set(d.engine.bodies.map((b) => b.id))
      for (const [id, center] of previous) {
        if (!ids.has(id)) expect(entitaIsVisible(center, 1, 16 / 9)).toBe(false)
      }
      previous = new Map(d.engine.bodies.map((b) => [b.id, b.center]))
    }
  }, 60000)

  it('nel silenzio non muoiono, non si congelano, rallentano per inerzia', () => {
    const d = driver(5, 2)
    for (let i = 0; i < 30 * 30; i += 1) musicFrame(d)
    const countBefore = d.engine.count
    const speedMusic = speedOf(d)
    const activityMusic = d.engine.activity
    for (let i = 0; i < 30 * 40; i += 1) silentFrame(d)
    expect(d.engine.count).toBe(countBefore)
    expect(d.engine.activity).toBeLessThan(activityMusic * 0.05)
    const speedSilence = speedOf(d)
    expect(speedSilence).toBeLessThan(Math.max(0.06, speedMusic * 0.2))
    // Deriva residua: non è mai zero, ma è quasi ferma.
    expect(speedSilence).toBeGreaterThan(0)
    const before = d.engine.bodies.map((b) => b.positions.slice())
    silentFrame(d)
    const after = d.engine.bodies.map((b) => b.positions)
    let maxStep = 0
    let anyMove = 0
    before.forEach((positions, index) => {
      for (let k = 0; k < positions.length; k += 1) {
        const step = Math.abs(after[index][k] - positions[k])
        maxStep = Math.max(maxStep, step)
        anyMove += step
      }
    })
    expect(anyMove).toBeGreaterThan(0)
    expect(maxStep).toBeLessThan(0.01)
    // Restano visibili: l'energia è conservata.
    for (const body of d.engine.bodies) expect(meanLight(body.light)).toBeGreaterThan(0.1)
  })

  it('al ritorno della musica riprende dallo stato raggiunto, senza salti', () => {
    const d = driver(6, 1)
    for (let i = 0; i < 30 * 20; i += 1) musicFrame(d)
    for (let i = 0; i < 30 * 20; i += 1) silentFrame(d)
    const centerBefore = d.engine.bodies[0].center
    const clockBefore = d.engine.lifeClock
    const positionsBefore = d.engine.bodies[0].positions.slice()
    musicFrame(d)
    const body = d.engine.bodies[0]
    expect(Math.hypot(body.center.x - centerBefore.x, body.center.y - centerBefore.y, body.center.z - centerBefore.z)).toBeLessThan(0.1)
    expect(Math.abs(d.engine.lifeClock - clockBefore)).toBeLessThan(1)
    let maxStep = 0
    for (let k = 0; k < positionsBefore.length; k += 1) maxStep = Math.max(maxStep, Math.abs(body.positions[k] - positionsBefore[k]))
    expect(maxStep).toBeLessThan(0.7)
  })

  it('nessun salto del reticolo fra frame durante le metamorfosi', () => {
    const d = driver(8, 2)
    let previous = new Map<number, Float32Array>()
    let maxStep = 0
    for (let i = 0; i < 30 * 120; i += 1) {
      musicFrame(d, { mid: 1 })
      for (const body of d.engine.bodies) {
        const last = previous.get(body.id)
        if (last) {
          for (let k = 0; k < last.length; k += 1) maxStep = Math.max(maxStep, Math.abs(body.positions[k] - last[k]))
        }
      }
      previous = new Map(d.engine.bodies.map((b) => [b.id, b.positions.slice()]))
    }
    expect(maxStep).toBeLessThan(1)
  }, 60000)

  it('la contrazione concentra l’energia: più luce per punto che nell’espansione', () => {
    const d = driver(12, 1)
    const samples: { extent: number; light: number }[] = []
    for (let i = 0; i < 30 * 60; i += 1) {
      musicFrame(d, { low: i % 300 < 150 ? 0.95 : 0.05 })
      const body = d.engine.bodies[0]
      samples.push({ extent: body.extent, light: meanLight(body.light) })
    }
    samples.sort((a, b) => a.extent - b.extent)
    const tenth = Math.floor(samples.length / 10)
    const contracted = samples.slice(0, tenth).reduce((s, x) => s + x.light, 0) / tenth
    const expanded = samples.slice(-tenth).reduce((s, x) => s + x.light, 0) / tenth
    expect(contracted).toBeGreaterThan(expanded)
  })

  it('senza beat né lowMid si sposta meno: la locomozione nasce dalla contrazione', () => {
    const measure = (bands: Partial<EntitaStepInput['bands']>, beats: boolean) => {
      const d = driver(21, 1)
      let distance = 0
      let last = d.engine.bodies[0]?.center
      for (let i = 0; i < 30 * 30; i += 1) {
        if (beats) musicFrame(d, bands)
        else {
          d.position += BEATS_PER_FRAME
          d.engine.step({
            dt: DT, beatStep: BEATS_PER_FRAME, musicalPosition: d.position, musical: true, beat: false,
            bands: { low: 0, lowMid: 0, mid: 0, high: 0, ...bands }, pressure: 0.7, profile: 'dub', aspect: 16 / 9,
          })
        }
        const body = d.engine.bodies.find((b) => b.id === 1)
        if (!body) break
        if (last) distance += Math.hypot(body.center.x - last.x, body.center.y - last.y, body.center.z - last.z)
        last = body.center
      }
      return distance
    }
    const active = measure({ low: 0.8, lowMid: 0.7 }, true)
    const still = measure({ low: 0, lowMid: 0 }, false)
    expect(active).toBeGreaterThan(still * 3)
  })

  it('il campo resta abitato: le entità escono dai margini solo per poco', () => {
    for (const seed of [2, 7, 13]) {
      const d = driver(seed)
      let inhabited = 0
      let longestEmpty = 0
      let empty = 0
      const frames = 10 * 300
      for (let i = 0; i < frames; i += 1) {
        if (i < frames * 0.7) musicFrame(d, {}, 0.1)
        else {
          d.engine.step({
            dt: 0.1, beatStep: 0, musicalPosition: d.position, musical: false, beat: false,
            bands: { low: 0, lowMid: 0, mid: 0, high: 0 }, pressure: null, profile: 'dub', aspect: 16 / 9,
          })
        }
        const visible = d.engine.bodies.some((b) => entitaIsVisible(b.center, 0.5, 16 / 9))
        if (visible) {
          inhabited += 1
          empty = 0
        } else {
          empty += 0.1
          longestEmpty = Math.max(longestEmpty, empty)
        }
      }
      expect(inhabited / frames).toBeGreaterThan(0.85)
      expect(longestEmpty).toBeLessThan(25)
    }
  }, 60000)

  it('si muove fluente: la velocità cambia senza strappi sul beat', () => {
    const d = driver(4)
    let previous = new Map<number, { x: number; y: number; z: number }>()
    let maxJerk = 0
    let maxSpeed = 0
    for (let i = 0; i < 30 * 60; i += 1) {
      musicFrame(d, { low: 0.9, lowMid: 0.8 })
      for (const body of d.engine.bodies) {
        const last = previous.get(body.id)
        const v = body.velocity
        maxSpeed = Math.max(maxSpeed, Math.hypot(v.x, v.y, v.z))
        if (last && i > 30) maxJerk = Math.max(maxJerk, Math.hypot(v.x - last.x, v.y - last.y, v.z - last.z))
      }
      previous = new Map(d.engine.bodies.map((b) => [b.id, b.velocity]))
    }
    expect(maxSpeed).toBeGreaterThan(0.2)
    // Nessun frame cambia la velocità di più di un ventesimo della massima.
    expect(maxJerk).toBeLessThan(maxSpeed * 0.05)
  }, 60000)

  it('nel silenzio non c’è microattività luminosa da high', () => {
    const d = driver(14, 1)
    for (let i = 0; i < 30 * 30; i += 1) silentFrame(d)
    const a = d.engine.bodies[0].light.slice()
    silentFrame(d)
    const b = d.engine.bodies[0].light
    let maxDelta = 0
    for (let k = 0; k < a.length; k += 1) maxDelta = Math.max(maxDelta, Math.abs(b[k] - a[k]))
    expect(maxDelta).toBeLessThan(0.05)
  })
})
