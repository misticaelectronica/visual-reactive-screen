import { describe, expect, it } from 'vitest'
import { DEFAULT_SETTINGS } from '@shared/defaults'
import { buildMorphingRotationCandidates, buildMorphingInterludeDeck, pickMorphingRotationCandidate } from '@shared/morphingRotation'
import { isMorphingAlgorithm, isMorphingAlgorithmEnabled } from '@shared/types'
import { blackPanelCarrierSize, blackPanelTiming, createBlackPanelMorphingCanvas } from './blackPanelMorphingCanvas'
import {
  createFluidLatticeMorphingCanvas,
  equalizeField,
  fluidLatticeCycleBeats,
  latticeFieldFromLuminance,
} from './fluidLatticeMorphingCanvas'

describe('nuove grammatiche di morphing V1 (PIANO-068)', () => {
  it('sono algoritmi di Morphing validi e attivi', () => {
    for (const id of ['black-panel-reveal', 'fluid-lattice']) {
      expect(isMorphingAlgorithm(id)).toBe(true)
      expect(isMorphingAlgorithmEnabled(id as 'black-panel-reveal')).toBe(true)
    }
  })

  it('entrano nella rotazione automatica, il 2001 resta fuori', () => {
    const ids = buildMorphingRotationCandidates().map((candidate) => candidate.id)
    expect(ids).toContain('black-panel-reveal:default')
    expect(ids).toContain('fluid-lattice:default')
    expect(ids.some((id) => id.startsWith('2001:'))).toBe(false)
    const current = { id: 'liquid:ritual-drift', label: '', algorithm: 'liquid' as const }
    const picked = new Set<string>()
    for (let roll = 0; roll < 200; roll += 1) {
      picked.add(pickMorphingRotationCandidate(current, false, () => (roll + 0.5) / 200).algorithm)
    }
    expect(picked.has('black-panel-reveal')).toBe(true)
    expect(picked.has('fluid-lattice')).toBe(true)
  })

  it('non estendono l’interludio 80/20 deprecato (DEP-001)', () => {
    const deck = buildMorphingInterludeDeck({ id: 'none', label: '', algorithm: 'none' }, () => 0.3)
    expect(deck.every((candidate) => candidate.algorithm === 'oniric' || candidate.algorithm === 'psy-hyp')).toBe(true)
  })

  it('techno è più fitto di ambient', () => {
    expect(blackPanelTiming('techno').holdBeats).toBeLessThan(blackPanelTiming('ambient').holdBeats)
    expect(blackPanelTiming('ambient').maxPanels).toBe(1)
    expect(fluidLatticeCycleBeats('techno')).toBeLessThan(fluidLatticeCycleBeats('ambient'))
  })

  it('il pannello portatore cresce a metà passaggio e torna a riposo, il nero resta', () => {
    const rest = { w: 0.3, h: 0.34 }
    expect(blackPanelCarrierSize(0, rest)).toEqual(rest)
    const peak = blackPanelCarrierSize(0.6, rest)
    expect(peak.w).toBeGreaterThan(0.6)
    expect(peak.w).toBeLessThan(0.8)
    const end = blackPanelCarrierSize(1, rest)
    expect(end.w).toBeCloseTo(rest.w)
    expect(end.h).toBeCloseTo(rest.h)
  })

  it('il campo delle isole nasce dai bordi della materia', () => {
    const width = 24
    const height = 12
    const luminance = new Float32Array(width * height)
    for (let y = 0; y < height; y += 1) {
      for (let x = 12; x < width; x += 1) luminance[y * width + x] = 1
    }
    const field = latticeFieldFromLuminance(luminance, width, height)
    expect(field[6 * width + 12]).toBeGreaterThan(field[6 * width + 1])
    const ranks = equalizeField(new Float32Array([5, 1, 3, 9]))
    expect(ranks[3]).toBeCloseTo(1)
    expect(ranks[1]).toBeCloseTo(0)
  })

  it('si creano e si distruggono pulendo il canvas', () => {
    for (const create of [createBlackPanelMorphingCanvas, createFluidLatticeMorphingCanvas]) {
      const container = document.createElement('div')
      const controller = create(container)
      controller.updateState({ settings: DEFAULT_SETTINGS } as never)
      controller.setOpacity(0.5)
      expect(container.querySelector('canvas')).not.toBeNull()
      controller.destroy()
      expect(container.querySelector('canvas')).toBeNull()
    }
  })
})
