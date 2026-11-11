import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import {
  HEADROOM_BANDS,
  SVG_DWELL_MAX_MS,
  SVG_DWELL_MIN_MS,
  headroomEnvelope,
  pickAnimatedSvg,
  SVG_NODE_VARIANTS,
  pickNodeVariant,
  pickSvgDwellMs,
  pickSvgIdleMs,
  pickSvgStartSeconds,
  planSvgVisit,
  prepareAnimatedSvgMarkup,
  psicheFilterPrimitives,
  psichePaletteFromHue,
  shiftAnimationBegins,
  shouldBurstHeadroom,
  SVG_FADE_OUT_MS,
  svgExitDue,
  svgClockRate,
} from './brainConstellationSvgNode'
import { FILTER_PSICHE_VARIANTS } from './brainFilterPsicheCanvas'

// Simula `count` navigazioni: `waiting(i)` dice se nella navigazione i c'è
// da aspettare. Ritorna lo storico delle visite.
function simulate(count: number, waiting: (index: number) => boolean): boolean[] {
  const history: boolean[] = []
  for (let i = 0; i < count; i++) {
    const plan = planSvgVisit(history)
    history.push(plan === 'mandatory' || (plan === 'if-waiting' && waiting(i)))
  }
  return history
}

function visitsPerBlock(history: boolean[]): number[] {
  const blocks: number[] = []
  for (let i = 0; i + 5 <= history.length; i += 5) {
    blocks.push(history.slice(i, i + 5).filter(Boolean).length)
  }
  return blocks
}

describe('regola «almeno 3 navigazioni su 5»', () => {
  it('3 visite in ogni blocco di 5 anche se non c\'è mai da aspettare', () => {
    const history = simulate(40, () => false)
    expect(visitsPerBlock(history)).toEqual(new Array(8).fill(3))
  })

  it('3 visite e non di più anche se c\'è sempre da aspettare', () => {
    const history = simulate(40, () => true)
    expect(visitsPerBlock(history)).toEqual(new Array(8).fill(3))
  })

  it('con attese sparse sceglie le navigazioni in cui si aspetta', () => {
    const waiting = (i: number) => i % 5 === 0 || i % 5 === 1 || i % 5 === 3
    const history = simulate(20, waiting)
    expect(visitsPerBlock(history)).toEqual([3, 3, 3, 3])
    history.forEach((visited, i) => expect(visited).toBe(waiting(i)))
  })

  it('a caso: sempre 3 su 5', () => {
    let seed = 7
    const random = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296
      return seed / 4294967296
    }
    const history = simulate(200, () => random() < 0.4)
    expect(visitsPerBlock(history).every((n) => n === 3)).toBe(true)
  })
})

describe('permanenza e scelta del file', () => {
  it('resta fra 3 e 9 secondi', () => {
    expect(pickSvgDwellMs(() => 0)).toBe(SVG_DWELL_MIN_MS)
    expect(pickSvgDwellMs(() => 1)).toBe(SVG_DWELL_MAX_MS)
    expect(SVG_DWELL_MIN_MS).toBe(3_000)
    expect(SVG_DWELL_MAX_MS).toBe(9_000)
  })

  it('non ripete lo stesso SVG due volte di fila', () => {
    const names = ['a.svg', 'b.svg', 'c.svg']
    for (let i = 0; i < 20; i++) {
      expect(pickAnimatedSvg(names, 'b.svg', () => i / 20)).not.toBe('b.svg')
    }
    expect(pickAnimatedSvg(['solo.svg'], 'solo.svg')).toBe('solo.svg')
    expect(pickAnimatedSvg([], null)).toBeNull()
  })
})

describe('permanenza nel nodo: fra 3 e 9 secondi', () => {
  // Simula la permanenza come lo stage: dall'arrivo nel nodo alla fine della
  // dissolvenza d'uscita, frame a `frameMs`, beat ogni `beatMs` (0 = silenzio).
  function stay(dwellMs: number, beatMs: number, frameMs: number, beatOffsetMs = 0): number {
    for (let t = 0; t < 60_000; t += frameMs) {
      const onBeat = beatMs > 0 && (t + beatOffsetMs) % beatMs < frameMs
      if (svgExitDue(t, dwellMs, onBeat)) return t + SVG_FADE_OUT_MS
    }
    return Infinity
  }

  it('resta fra 3 e 9 s con ogni permanenza scelta, ogni tempo e ogni fase del beat', () => {
    for (let i = 0; i <= 40; i++) {
      const dwell = pickSvgDwellMs(() => i / 40)
      for (const beatMs of [0, 333, 469, 500, 600, 857, 1_200]) {
        for (const frameMs of [8, 16, 34, 100]) {
          for (const offset of [0, 97, 251]) {
            const total = stay(dwell, beatMs, frameMs, offset)
            expect(total).toBeGreaterThanOrEqual(SVG_DWELL_MIN_MS)
            expect(total).toBeLessThanOrEqual(SVG_DWELL_MAX_MS + frameMs)
          }
        }
      }
    }
  })

  it('in silenzio esce esattamente alla scadenza scelta', () => {
    expect(stay(6_000, 0, 1)).toBe(6_000)
    expect(stay(3_000, 0, 1)).toBe(3_000)
    expect(stay(9_000, 0, 1)).toBe(9_000)
  })

  it('con il beat esce sul beat, senza superare la scadenza', () => {
    const total = stay(6_000, 500, 1, 0)
    expect(total).toBeGreaterThan(6_000 - 700)
    expect(total).toBeLessThanOrEqual(6_000)
  })
})

describe('attesa lunga senza ingressi', () => {
  it('dopo 20–35 s si entra in un nodo animato', () => {
    expect(pickSvgIdleMs(() => 0)).toBe(20_000)
    expect(pickSvgIdleMs(() => 1)).toBe(35_000)
    expect(pickSvgIdleMs(() => 0.5)).toBe(27_500)
  })
})

describe('istante di partenza', () => {
  it('fra 2 e 8 secondi del loop', () => {
    expect(pickSvgStartSeconds(() => 0)).toBe(2)
    expect(pickSvgStartSeconds(() => 1)).toBe(8)
  })

  it('sposta gli inizi a orologio, lascia quelli a evento', () => {
    const doc = new DOMParser().parseFromString(
      '<svg xmlns="http://www.w3.org/2000/svg"><rect>' +
        '<animate id="a" dur="10s"/><animate id="b" begin="1.28s;5.48s" dur="3s"/>' +
        '<animate id="c" begin="500ms" dur="1s"/><set id="d" begin="click" to="1"/>' +
        '</rect></svg>',
      'image/svg+xml',
    )
    shiftAnimationBegins(doc.documentElement, 4)
    const begin = (id: string) => doc.getElementById(id)?.getAttribute('begin')
    expect(begin('a')).toBe('-4.000s')
    expect(begin('b')).toBe('-2.720s;1.480s')
    expect(begin('c')).toBe('-3.500s')
    expect(begin('d')).toBe('click')
  })
})

describe('animazione a ritmo', () => {
  it('in silenzio l\'animazione è ferma', () => {
    expect(svgClockRate(false, 1, 1)).toBe(0)
  })

  it('avanza piano fra i colpi e spinge sul kick', () => {
    const between = svgClockRate(true, 0, 0.2)
    const onKick = svgClockRate(true, 1, 0.2)
    expect(between).toBeGreaterThan(0.3)
    expect(between).toBeLessThan(0.7)
    expect(onKick).toBeGreaterThan(between * 3)
  })
})

describe('glitch Max Headroom', () => {
  it('scatta su un beat forte a inizio battuta, non su ogni colpo', () => {
    expect(shouldBurstHeadroom(8, 0.6, null, 'techno')).toBe(true)
    expect(shouldBurstHeadroom(9, 0.6, 8, 'techno')).toBe(false)
    expect(shouldBurstHeadroom(10, 0.6, 8, 'techno')).toBe(false)
    expect(shouldBurstHeadroom(12, 0.2, 8, 'techno')).toBe(false)
  })

  it('un picco lo accende anche fuori battuta, mai sul beat seguente', () => {
    expect(shouldBurstHeadroom(13, 0.9, 8, 'dub')).toBe(true)
    expect(shouldBurstHeadroom(14, 0.95, 13, 'dub')).toBe(false)
  })

  it('in ambient la battuta è di 8', () => {
    expect(shouldBurstHeadroom(4, 0.6, null, 'ambient')).toBe(false)
    expect(shouldBurstHeadroom(8, 0.6, null, 'ambient')).toBe(true)
  })

  it('pieno, poi cala, poi spento', () => {
    expect(headroomEnvelope(0)).toBe(1)
    expect(headroomEnvelope(400)).toBe(1)
    expect(headroomEnvelope(625)).toBeCloseTo(0.5, 2)
    expect(headroomEnvelope(900)).toBe(0)
  })
})

describe('filtri di Filter Psiche come filtro SVG', () => {
  const palette = psichePaletteFromHue(0.3)

  it('palette di 5 colori dal buio alla luce', () => {
    expect(palette).toHaveLength(5)
    const light = (hex: string) =>
      [1, 3, 5].reduce((sum, i) => sum + Number.parseInt(hex.slice(i, i + 2), 16), 0)
    expect(light(palette[0])).toBeLessThan(light(palette[4]))
  })

  it('inverted-pulse è la stessa matrice di variantPixel', () => {
    const markup = psicheFilterPrimitives('inverted-pulse', palette)
    expect(markup).toContain('-0.82 0 0 0')
    expect(markup).toContain('feColorMatrix')
  })

  it('ogni variante produce un filtro valido', () => {
    for (const variant of FILTER_PSICHE_VARIANTS) {
      const doc = new DOMParser().parseFromString(
        `<svg xmlns="http://www.w3.org/2000/svg"><filter id="f">${psicheFilterPrimitives(variant, palette)}</filter></svg>`,
        'image/svg+xml',
      )
      expect(doc.getElementsByTagName('parsererror')).toHaveLength(0)
      expect(doc.querySelector('filter')?.children.length).toBeGreaterThan(0)
    }
  })
})

describe('sfondo scuro', () => {
  it('le varianti dei nodi lasciano scuro il nero', () => {
    for (const variant of SVG_NODE_VARIANTS) {
      // Nero in ingresso: per duotone e ramp la tabella parte dal primo
      // colore della palette, scuro.
      const markup = psicheFilterPrimitives(variant, psichePaletteFromHue(0.4))
      const first = [...markup.matchAll(/tableValues="([^"]+)"/g)].map((m) => Number(m[1].split(' ')[0]))
      expect(first.length).toBe(3)
      first.forEach((value) => expect(value).toBeLessThan(0.2))
    }
  })

  it('alterna le varianti senza ripetere', () => {
    expect(pickNodeVariant('acid-duotone', () => 0)).toBe('thermal-dream')
    expect(pickNodeVariant('thermal-dream', () => 0.9)).toBe('acid-duotone')
    expect(SVG_NODE_VARIANTS).toContain(pickNodeVariant(null))
  })
})

describe('preparazione del markup', () => {
  const sample =
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 50">' +
    '<defs><linearGradient id="g"/></defs><title>t</title>' +
    '<rect id="r" width="100" height="50"><animate attributeName="x" dur="10s" values="0;10;0" repeatCount="indefinite"/></rect>' +
    '<circle r="5"/></svg>'

  it('avvolge il contenuto nel gruppo filtrato e aggiunge le bande del glitch', () => {
    const prepared = prepareAnimatedSvgMarkup(sample, 'acid-duotone', psichePaletteFromHue(0.1), HEADROOM_BANDS)
    expect(prepared).not.toBeNull()
    const svg = prepared!.svg
    expect(prepared!.viewBox).toEqual([0, 0, 100, 50])
    const content = svg.querySelector('#mrs-node-content')
    expect(content?.getAttribute('filter')).toBe('url(#mrs-node-psiche)')
    expect(content?.querySelector('#r')).not.toBeNull()
    expect(content?.querySelector('circle')).not.toBeNull()
    // L'animazione resta sul suo elemento.
    expect(svg.querySelector('#r animate')).not.toBeNull()
    expect(svg.querySelector('defs #mrs-node-psiche')).not.toBeNull()
    const tears = svg.querySelector('[data-mrs-headroom]')
    expect(tears?.getAttribute('display')).toBe('none')
    expect(tears?.querySelectorAll('use')).toHaveLength(HEADROOM_BANDS)
  })

  it('rifiuta un file che non è un SVG', () => {
    expect(prepareAnimatedSvgMarkup('<html></html>', 'acid-duotone', psichePaletteFromHue(0), 2)).toBeNull()
  })

  it('prepara gli SVG veri di config/animated-svg', () => {
    const directory = path.resolve(__dirname, '../../../../config/animated-svg')
    const names = readdirSync(directory).filter((name) => name.endsWith('.svg'))
    expect(names.length).toBeGreaterThanOrEqual(3)
    for (const name of names) {
      const prepared = prepareAnimatedSvgMarkup(
        readFileSync(path.join(directory, name), 'utf8'),
        'thermal-dream',
        psichePaletteFromHue(0.5),
        2,
      )
      expect(prepared, name).not.toBeNull()
      expect(prepared!.viewBox[2]).toBeGreaterThan(0)
      expect(prepared!.svg.querySelector('#mrs-node-content')?.childNodes.length, name).toBeGreaterThan(0)
    }
  })
})
