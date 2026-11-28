import { describe, expect, it } from 'vitest'
import {
  buildMorphingInterludeDeck,
  buildMorphingRotationCandidates,
  pickMorphingRotationCandidate,
} from './morphingRotation'
import { SLIT_SCAN_PRESETS } from './slitScanPresets'
import { isMorphingAlgorithmEnabled } from './types'

describe('morphing interlude deck', () => {
  it('estrae una variante casuale per famiglia prima di ricominciare, escludendo Liquid e 2001', () => {
    const deck = buildMorphingInterludeDeck({
      id: 'psy-hyp:default',
      label: 'PsyHyp',
      algorithm: 'psy-hyp',
      presetId: 'default',
    }, () => 0)

    expect(deck).toHaveLength(2)
    expect(new Set(deck.map((candidate) => candidate.algorithm))).toEqual(
      new Set(['oniric', 'psy-hyp']),
    )
    expect(deck.map((candidate) => candidate.algorithm)).not.toContain('liquid')
    expect(deck.map((candidate) => candidate.algorithm)).not.toContain('2001')
  })

  it('produce una scelta ripetibile con una sorgente random controllata', () => {
    const previous = {
      id: 'oniric:base',
      label: 'Oniric Base',
      algorithm: 'oniric' as const,
      presetId: 'base',
    }
    expect(buildMorphingInterludeDeck(previous, () => 0.5)).toEqual(
      buildMorphingInterludeDeck(previous, () => 0.5),
    )
  })
})

describe('2001 disattivato, non cancellato', () => {
  it('resta nel codice con tutti i preset ma esce dalla rotazione', () => {
    expect(isMorphingAlgorithmEnabled('2001')).toBe(false)
    expect(SLIT_SCAN_PRESETS.length).toBeGreaterThan(0)
    expect(buildMorphingRotationCandidates().map((candidate) => candidate.algorithm)).not.toContain('2001')
  })

  it('la rotazione non sceglie mai il 2001, nemmeno partendo dal 2001', () => {
    const current = { id: '2001:base', label: '2001', algorithm: '2001' as const, presetId: 'base' }
    for (let step = 0; step < 200; step += 1) {
      const roll = step / 200
      expect(pickMorphingRotationCandidate(current, false, () => roll).algorithm).not.toBe('2001')
    }
  })
})
