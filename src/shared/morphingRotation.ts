import { MORPHING_PRESETS } from './morphingPresets'
import { PSY_HYP_MORPHING_PRESETS } from './psyHypMorphingShapes'
import { SLIT_SCAN_PRESETS } from './slitScanPresets'
import {
  GRAMMAR_MORPHING_PRESETS,
  isMorphingAlgorithmEnabled,
  type AppSettings,
  type MorphingAlgorithm,
} from './types'

export type MorphingRotationCandidate = {
  id: string
  label: string
  algorithm: 'none' | MorphingAlgorithm
  presetId?: string
}

const MORPHING_FAMILIES: MorphingAlgorithm[] = [
  'oniric',
  'psy-hyp',
]

function randomIndex(length: number, random: () => number): number {
  return Math.min(length - 1, Math.max(0, Math.floor(random() * length)))
}

export function buildMorphingRotationCandidates(): MorphingRotationCandidate[] {
  const candidates: MorphingRotationCandidate[] = [
    { id: 'no-morphing', label: 'No Morphing', algorithm: 'none' },
    ...MORPHING_PRESETS.map((preset) => ({
      id: `liquid:${preset.id}`,
      label: `Liquid Morphing - ${preset.name}`,
      algorithm: 'liquid' as const,
      presetId: preset.id,
    })),
    {
      id: 'oniric:default',
      label: 'Oniric Morphing - default',
      algorithm: 'oniric',
      presetId: 'default',
    } as const,
    ...MORPHING_PRESETS.map((preset) => ({
      id: `oniric:${preset.id}`,
      label: `Oniric Morphing - ${preset.name}`,
      algorithm: 'oniric' as const,
      presetId: preset.id,
    })),
    ...PSY_HYP_MORPHING_PRESETS.map((preset) => ({
      id: `psy-hyp:${preset.id}`,
      label: `PsyHypMorphing - ${preset.name}`,
      algorithm: 'psy-hyp' as const,
      presetId: preset.id,
    })),
    ...SLIT_SCAN_PRESETS.map((preset) => ({
      id: `2001:${preset.id}`,
      label: preset.name,
      algorithm: '2001' as const,
      presetId: preset.id,
    })),
    ...GRAMMAR_MORPHING_PRESETS.map((preset) => ({
      id: `black-panel-reveal:${preset.id}`,
      label: 'Black Panel Reveal',
      algorithm: 'black-panel-reveal' as const,
      presetId: preset.id,
    })),
    ...GRAMMAR_MORPHING_PRESETS.map((preset) => ({
      id: `fluid-lattice:${preset.id}`,
      label: 'Fluid Lattice Morph',
      algorithm: 'fluid-lattice' as const,
      presetId: preset.id,
    })),
    ...GRAMMAR_MORPHING_PRESETS.map((preset) => ({
      id: `dust-veil:${preset.id}`,
      label: 'Dust Veil',
      algorithm: 'dust-veil' as const,
      presetId: preset.id,
    })),
    ...GRAMMAR_MORPHING_PRESETS.map((preset) => ({
      id: `entita:${preset.id}`,
      label: 'Entità',
      algorithm: 'entita' as const,
      presetId: preset.id,
    })),
    ...GRAMMAR_MORPHING_PRESETS.map((preset) => ({
      id: `onde-gravitazionali:${preset.id}`,
      label: 'Onde Gravitazionali',
      algorithm: 'onde-gravitazionali' as const,
      presetId: preset.id,
    })),
  ]
  return candidates.filter(
    (candidate) => candidate.algorithm === 'none' || isMorphingAlgorithmEnabled(candidate.algorithm),
  )
}

export function morphingRotationCandidateFromSettings(
  settings: AppSettings,
): MorphingRotationCandidate {
  if (!settings.useMorphing) {
    return { id: 'no-morphing', label: 'No Morphing', algorithm: 'none' }
  }
  return {
    id: `${settings.morphingAlgorithm}:${settings.morphingPresetId}`,
    label: `${settings.morphingAlgorithm} - ${settings.morphingPresetId}`,
    algorithm: settings.morphingAlgorithm,
    presetId: settings.morphingPresetId,
  }
}

export function pickMorphingRotationCandidate(
  current: MorphingRotationCandidate,
  forceNoMorphing: boolean,
  random: () => number = Math.random,
): MorphingRotationCandidate {
  const candidates = buildMorphingRotationCandidates()
  if (forceNoMorphing) return candidates[0]

  const pools = {
    liquid: candidates.filter(
      (candidate) => candidate.algorithm === 'liquid' && candidate.id !== current.id,
    ),
    oniric: candidates.filter(
      (candidate) => candidate.algorithm === 'oniric' && candidate.id !== current.id,
    ),
    psyHyp: candidates.filter(
      (candidate) => candidate.algorithm === 'psy-hyp' && candidate.id !== current.id,
    ),
    slitScan: candidates.filter(
      (candidate) => candidate.algorithm === '2001' && candidate.id !== current.id,
    ),
    blackPanel: candidates.filter(
      (candidate) => candidate.algorithm === 'black-panel-reveal' && candidate.id !== current.id,
    ),
    fluidLattice: candidates.filter(
      (candidate) => candidate.algorithm === 'fluid-lattice' && candidate.id !== current.id,
    ),
    dustVeil: candidates.filter(
      (candidate) => candidate.algorithm === 'dust-veil' && candidate.id !== current.id,
    ),
    entita: candidates.filter(
      (candidate) => candidate.algorithm === 'entita' && candidate.id !== current.id,
    ),
    ondeGravitazionali: candidates.filter(
      (candidate) => candidate.algorithm === 'onde-gravitazionali' && candidate.id !== current.id,
    ),
  }
  const weightedFamilies = [
    { family: 'liquid' as const, weight: pools.liquid.length > 0 ? 0.23 : 0 },
    { family: 'oniric' as const, weight: pools.oniric.length > 0 ? 0.23 : 0 },
    { family: 'psyHyp' as const, weight: pools.psyHyp.length > 0 ? 0.24 : 0 },
    { family: 'slitScan' as const, weight: pools.slitScan.length > 0 ? 0.20 : 0 },
    { family: 'blackPanel' as const, weight: pools.blackPanel.length > 0 ? 0.15 : 0 },
    { family: 'fluidLattice' as const, weight: pools.fluidLattice.length > 0 ? 0.15 : 0 },
    { family: 'dustVeil' as const, weight: pools.dustVeil.length > 0 ? 0.15 : 0 },
    { family: 'entita' as const, weight: pools.entita.length > 0 ? 0.15 : 0 },
    { family: 'ondeGravitazionali' as const, weight: pools.ondeGravitazionali.length > 0 ? 0.15 : 0 },
  ]
  const total = weightedFamilies.reduce((sum, item) => sum + item.weight, 0)
  if (total <= 0) {
    const fallback = candidates.filter(
      (candidate) => candidate.id !== current.id && candidate.algorithm !== 'none',
    )
    return fallback[Math.floor(random() * fallback.length) % fallback.length] ?? candidates[0]
  }

  let roll = random() * total
  for (const item of weightedFamilies) {
    // Una famiglia senza candidati (es. un algoritmo disattivato) non si sceglie
    // mai, nemmeno con roll = 0.
    if (item.weight <= 0) continue
    roll -= item.weight
    if (roll <= 0) {
      const pool =
        item.family === 'slitScan'
          ? pools.slitScan
          : item.family === 'blackPanel'
            ? pools.blackPanel
            : item.family === 'fluidLattice'
              ? pools.fluidLattice
              : item.family === 'dustVeil'
                ? pools.dustVeil
              : item.family === 'entita'
                ? pools.entita
              : item.family === 'ondeGravitazionali'
                ? pools.ondeGravitazionali
              : item.family === 'liquid'
            ? pools.liquid
            : item.family === 'oniric'
              ? pools.oniric
              : pools.psyHyp
      return pool[Math.floor(random() * pool.length) % pool.length]
    }
  }
  const pool =
    pools.psyHyp.length > 0
      ? pools.psyHyp
      : pools.liquid.length > 0
        ? pools.liquid
        : pools.oniric
  return pool[Math.floor(random() * pool.length) % pool.length]
}

/**
 * Estrae un preset per famiglia e mescola le famiglie senza permettere che il
 * primo interludio ripeta quella appena mostrata. Il mazzo viene consumato
 * prima di essere ricreato, così l'alternanza esterna non converge sempre
 * sullo stesso algoritmo.
 */
export function buildMorphingInterludeDeck(
  previous: MorphingRotationCandidate,
  random: () => number = Math.random,
): MorphingRotationCandidate[] {
  const candidates = buildMorphingRotationCandidates()
  const deck = MORPHING_FAMILIES.flatMap((algorithm) => {
    const family = candidates.filter(
      (candidate) =>
        candidate.algorithm === algorithm && candidate.id !== previous.id,
    )
    if (family.length === 0) return []
    return [family[randomIndex(family.length, random)]]
  })
  for (let index = deck.length - 1; index > 0; index -= 1) {
    const target = randomIndex(index + 1, random)
    ;[deck[index], deck[target]] = [deck[target], deck[index]]
  }
  if (deck.length > 1 && deck[0].algorithm === previous.algorithm) {
    const replacement = deck.findIndex(
      (candidate) => candidate.algorithm !== previous.algorithm,
    )
    ;[deck[0], deck[replacement]] = [deck[replacement], deck[0]]
  }
  return deck
}
