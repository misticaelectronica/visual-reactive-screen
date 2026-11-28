import { describe, expect, it } from 'vitest'
import { phaseSettings, psyEase, psyStrokeSegmentVisibility, relaxPoints } from './psyHypMorphingCanvas'

describe('PsyHypMorphing: continuità (disp. Capo Supremo 2026-11-28)', () => {
  it('le impostazioni di fase cambiano senza gradini', () => {
    for (let step = 0; step < 200; step += 1) {
      const a = phaseSettings(step / 200)
      const b = phaseSettings((step + 1) / 200)
      expect(Math.abs(a.deformationMultiplier - b.deformationMultiplier)).toBeLessThan(0.03)
      expect(Math.abs(a.structureAlphaMultiplier - b.structureAlphaMultiplier)).toBeLessThan(0.03)
      expect(Math.abs(a.blurMultiplier - b.blurMultiplier)).toBeLessThan(0.03)
    }
    // Capi del passaggio identici: il ciclo seguente riparte dallo stesso stato.
    expect(phaseSettings(0)).toEqual(phaseSettings(1))
  })

  it('la forma non si ferma ai capi del passaggio', () => {
    expect(psyEase(0)).toBe(0)
    expect(psyEase(1)).toBeCloseTo(1)
    expect(psyEase(0.02) - psyEase(0)).toBeGreaterThan(0.008)
    expect(psyEase(1) - psyEase(0.98)).toBeGreaterThan(0.008)
  })

  it('un salto fra tratti separati non viene disegnato, un tratto vicino sì', () => {
    const near = psyStrokeSegmentVisibility({ x: 0, y: 0 }, { x: 0.05, y: 0 }, { x: 0.1, y: 0 }, 5, 96, 1, 1)
    const jump = psyStrokeSegmentVisibility({ x: 0, y: 0 }, { x: 0.05, y: 0 }, { x: 1.5, y: 0 }, 5, 96, 1, 1)
    expect(near).toBe(1)
    expect(jump).toBe(0)
  })

  it('un tratto che si allontana sfuma per gradi invece di sparire di colpo', () => {
    const values = [0.2, 0.26, 0.32, 0.38, 0.42].map((x) =>
      psyStrokeSegmentVisibility({ x: 0, y: 0 }, { x: 0.01, y: 0 }, { x: x + 0.01, y: 0 }, 5, 96, 1, 1))
    for (let i = 1; i < values.length; i += 1) expect(values[i]).toBeLessThanOrEqual(values[i - 1])
    expect(values[0]).toBeCloseTo(1)
    expect(values[values.length - 1]).toBeCloseTo(0)
  })

  it('a metà passaggio la forma si scioglie in una curva, ai capi resta intatta', () => {
    const zigzag = Array.from({ length: 24 }, (_, i) => ({ x: i * 0.05, y: i % 2 === 0 ? 0.08 : -0.08 }))
    const amplitude = (points: { y: number }[]) => Math.max(...points.slice(3, -3).map((p) => Math.abs(p.y)))
    expect(relaxPoints(zigzag, 0, false)).toBe(zigzag)
    expect(amplitude(relaxPoints(zigzag, 0.5, false))).toBeLessThan(amplitude(zigzag) * 0.5)
  })
})
