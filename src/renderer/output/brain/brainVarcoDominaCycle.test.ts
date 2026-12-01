import { describe, expect, it } from 'vitest'
import { createDominaKeyDetector, isDominaKey } from '@shared/varcoDominaKey'
import {
  DOMINA_CYCLE,
  DOMINA_YEARS,
  createDominaCycle,
  createDominaDeck,
  DOMINA_EMERGENCE_SHARE,
  dominaPassageDurationMs,
  pickDominaConnectionMs,
  dominaPerception,
  formatDominaDate,
  pickDominaDate,
} from './brainVarcoDominaCycle'

const sequence = (values: number[]) => {
  let index = 0
  return () => values[index++ % values.length]
}

describe('doppio D', () => {
  it('una pressione sola non apre nulla, due ravvicinate sì', () => {
    const detector = createDominaKeyDetector(450)
    expect(detector.press(0)).toBe(false)
    expect(detector.press(300)).toBe(true)
  })

  it('due pressioni lontane non formano una coppia', () => {
    const detector = createDominaKeyDetector(450)
    expect(detector.press(0)).toBe(false)
    expect(detector.press(900)).toBe(false)
    expect(detector.press(1_200)).toBe(true)
  })

  it('una terza pressione non riapre: la coppia azzera lo stato', () => {
    const detector = createDominaKeyDetector(450)
    detector.press(0)
    expect(detector.press(100)).toBe(true)
    expect(detector.press(200)).toBe(false)
  })

  it('autorepeat e modificatori esclusi', () => {
    expect(isDominaKey({ key: 'd', code: 'KeyD' })).toBe(true)
    expect(isDominaKey({ key: 'd', code: 'KeyD', repeat: true })).toBe(false)
    expect(isDominaKey({ key: 'D', code: 'KeyD', shiftKey: true })).toBe(false)
    expect(isDominaKey({ key: 'd', code: 'KeyD', metaKey: true })).toBe(false)
    expect(isDominaKey({ key: 'e', code: 'KeyE' })).toBe(false)
  })
})

describe('ciclo VARCO DOMINA', () => {
  it('attraversamento iniziale nella forbice 12–18 s della nota', () => {
    const total = dominaPassageDurationMs()
    expect(total).toBeGreaterThanOrEqual(12_000)
    expect(total).toBeLessThanOrEqual(18_000)
  })

  it('percorre le fasi nell’ordine del brief e la connessione cade da sola', () => {
    const cycle = createDominaCycle(() => 0.5)
    expect(cycle.toggle(0)).toBe('enter')
    const seen: string[] = [cycle.phase()]
    for (let t = 0; t <= 200_000; t += 100) seen.push(...cycle.step(t))
    expect(seen).toEqual(['glitch', 'network', 'escape', 'black-hole', 'tunnel', 'emergence', 'domina', 'return', 'off'])
  })

  it('conto alla rovescia: dall’ingresso in DOMINA a zero, poi ritorno', () => {
    const cycle = createDominaCycle(() => 0.5)
    cycle.toggle(0)
    const passage = dominaPassageDurationMs()
    cycle.step(passage)
    const connection = cycle.state(passage).connectionRemainingMs as number
    expect(connection).toBeGreaterThanOrEqual(50_000)
    expect(connection).toBeLessThanOrEqual(75_000)
    expect(cycle.state(passage + 5_000).connectionRemainingMs).toBe(connection - 5_000)
    // Il riaffioramento finisce prima della caduta.
    cycle.step(passage + connection * DOMINA_EMERGENCE_SHARE)
    expect(cycle.phase()).toBe('domina')
    expect(cycle.state(passage + connection * DOMINA_EMERGENCE_SHARE).emergence).toBe(1)
    cycle.step(passage + connection - 1)
    expect(cycle.phase()).toBe('domina')
    cycle.step(passage + connection)
    expect(cycle.phase()).toBe('return')
    expect(cycle.state(passage + connection).connectionRemainingMs).toBeNull()
  })

  it('connessione fra 50 e 75 s, secondi interi, estremi inclusi', () => {
    expect(pickDominaConnectionMs(() => 0)).toBe(50_000)
    expect(pickDominaConnectionMs(() => 0.9999)).toBe(75_000)
    for (let i = 0; i < 500; i++) {
      const ms = pickDominaConnectionMs()
      expect(ms % 1000).toBe(0)
      expect(ms).toBeGreaterThanOrEqual(50_000)
      expect(ms).toBeLessThanOrEqual(75_000)
    }
  })

  it('il doppio D è ignorato durante il viaggio e durante il ritorno', () => {
    const cycle = createDominaCycle(() => 0.5)
    cycle.toggle(0)
    expect(cycle.toggle(1_000)).toBe('ignored')
    cycle.step(5_000)
    expect(cycle.toggle(5_000)).toBe('ignored')
    cycle.step(17_000)
    expect(cycle.phase()).toBe('emergence')
    expect(cycle.toggle(17_000)).toBe('exit')
    expect(cycle.phase()).toBe('return')
    expect(cycle.toggle(17_100)).toBe('ignored')
    cycle.step(17_000 + (DOMINA_CYCLE.return.durationMs ?? 0))
    expect(cycle.phase()).toBe('off')
    expect(cycle.isActive()).toBe(false)
  })

  it('la data è estratta una volta per ingresso e resta invariata', () => {
    const cycle = createDominaCycle(sequence([0.1, 0.3, 0.9, 0.6]))
    cycle.toggle(0)
    const first = cycle.state(0).date
    for (let t = 0; t <= 30_000; t += 500) {
      cycle.step(t)
      expect(cycle.state(t).date).toEqual(first)
    }
    cycle.toggle(30_000)
    cycle.step(40_000)
    expect(cycle.state(40_000).date).toBeNull()
    cycle.toggle(90_000)
    expect(cycle.state(90_000).date).not.toBeNull()
  })

  it('il riaffioramento appartiene alla dimensione e cresce fino a 1', () => {
    const cycle = createDominaCycle(() => 0.5)
    cycle.toggle(0)
    const passage = dominaPassageDurationMs()
    cycle.step(passage)
    expect(cycle.phase()).toBe('emergence')
    expect(cycle.state(passage).emergence).toBe(0)
    const emergenceMs = (cycle.state(passage).connectionRemainingMs as number) * DOMINA_EMERGENCE_SHARE
    cycle.step(passage + emergenceMs / 2)
    expect(cycle.state(passage + emergenceMs / 2).emergence).toBeCloseTo(0.5, 2)
  })

  it('un nuovo ingresso riparte da zero', () => {
    const cycle = createDominaCycle(() => 0.5)
    cycle.toggle(0)
    const passage = dominaPassageDurationMs()
    cycle.step(passage + 10_000)
    cycle.toggle(passage + 10_000)
    cycle.step(passage + 50_000)
    expect(cycle.phase()).toBe('off')
    cycle.toggle(200_000)
    cycle.step(200_000 + passage + 1_000)
    const emergenceMs = 63_000 * DOMINA_EMERGENCE_SHARE
    expect(cycle.state(200_000 + passage + 1_000).emergence).toBeCloseTo(1_000 / emergenceMs, 3)
  })

  it('ritorno forzato solo da riaffioramento o DOMINA', () => {
    const cycle = createDominaCycle(() => 0.5)
    expect(cycle.forceReturn(0)).toBe(false)
    cycle.toggle(0)
    expect(cycle.forceReturn(100)).toBe(false)
    cycle.step(dominaPassageDurationMs())
    expect(cycle.forceReturn(dominaPassageDurationMs())).toBe(true)
    expect(cycle.phase()).toBe('return')
  })
})

describe('destinazione temporale', () => {
  it('da giugno a settembre fra il 1997 e il 2001, sempre di notte', () => {
    for (let i = 0; i < 2_000; i++) {
      const date = pickDominaDate()
      expect(DOMINA_YEARS).toContain(date.year)
      expect([6, 7, 8, 9]).toContain(date.month)
      expect(date.day).toBeGreaterThanOrEqual(1)
      expect(date.day).toBeLessThanOrEqual(date.month === 6 || date.month === 9 ? 30 : 31)
      expect([22, 23, 0, 1, 2, 3, 4]).toContain(date.hour)
      expect(date.minute).toBeGreaterThanOrEqual(0)
      expect(date.minute).toBeLessThanOrEqual(59)
    }
  })

  it('estremi: 1° giugno 22:00 e 30 settembre 04:59', () => {
    expect(pickDominaDate(sequence([0, 0, 0, 0]))).toEqual({ day: 1, month: 6, year: 1997, hour: 22, minute: 0 })
    expect(pickDominaDate(sequence([0.9999, 0.9999, 0.9999, 0.9999]))).toEqual({ day: 30, month: 9, year: 2001, hour: 4, minute: 59 })
  })

  it('formato OSD GG.MM.AAAA - HH:MM', () => {
    expect(formatDominaDate({ day: 15, month: 6, year: 1999, hour: 1, minute: 37 })).toBe('15.06.1999 - 01:37')
    expect(formatDominaDate({ day: 2, month: 9, year: 2001, hour: 23, minute: 5 })).toBe('02.09.2001 - 23:05')
  })
})

describe('riaffioramento', () => {
  it('continuo e monotono, senza accensioni improvvise', () => {
    let previous = dominaPerception(0, 30)
    expect(previous.opacity).toBeLessThan(0.1)
    expect(previous.blurPx).toBeCloseTo(30, 5)
    for (let i = 1; i <= 500; i++) {
      const current = dominaPerception(i / 500, 30)
      expect(current.opacity).toBeGreaterThanOrEqual(previous.opacity)
      expect(current.blurPx).toBeLessThanOrEqual(previous.blurPx)
      expect(current.opacity - previous.opacity).toBeLessThan(0.01)
      previous = current
    }
    expect(previous.opacity).toBeCloseTo(1, 5)
    expect(previous.blurPx).toBeCloseTo(0, 5)
    expect(previous.saturation).toBeCloseTo(1, 5)
  })
})

describe('mazzo fotografico', () => {
  it('senza reinserimento fino all’esaurimento', () => {
    const deck = createDominaDeck(['a', 'b', 'c', 'd'])
    const round = [deck.next(), deck.next(), deck.next(), deck.next()]
    expect(new Set(round).size).toBe(4)
    expect(deck.next()).not.toBeNull()
  })

  it('a mazzo rimescolato non ripete subito l’ultima', () => {
    for (let trial = 0; trial < 200; trial++) {
      const deck = createDominaDeck(['a', 'b', 'c'])
      const first = [deck.next(), deck.next(), deck.next()]
      expect(deck.next()).not.toBe(first[2])
    }
  })

  it('una foto sola basta; le escluse non tornano', () => {
    const single = createDominaDeck(['solo.jpg'])
    expect(single.next()).toBe('solo.jpg')
    expect(single.next()).toBe('solo.jpg')
    const deck = createDominaDeck(['a', 'b'])
    deck.exclude('a')
    for (let i = 0; i < 10; i++) expect(deck.next()).toBe('b')
    deck.exclude('b')
    expect(deck.next()).toBeNull()
  })
})

describe('scritte del varco', () => {
  it('conto alla rovescia CONNECTION LOST IN mm:ss', async () => {
    const { formatConnectionCountdown, dominaPassageBlinkOn, dominaGlyph, DOMINA_PASSAGE_LABEL } = await import('./brainVarcoDomina')
    expect(formatConnectionCountdown(37_000)).toBe('CONNECTION LOST IN 00:37')
    expect(formatConnectionCountdown(36_200)).toBe('CONNECTION LOST IN 00:37')
    expect(formatConnectionCountdown(0)).toBe('CONNECTION LOST IN 00:00')
    expect(dominaPassageBlinkOn(0)).toBe(true)
    expect(dominaPassageBlinkOn(800)).toBe(false)
    for (const char of `${DOMINA_PASSAGE_LABEL}15.06.1999 - 01:37`) expect(dominaGlyph(char)).not.toBeNull()
  })
})

describe('comparsa delle foto in DOMINA', () => {
  it('dura fra 10 e 15 secondi, a battiti interi', async () => {
    const { pickDominaPhotoTransitionMs } = await import('./brainVarcoDominaCycle')
    for (const beat of [260, 428, 500, 612, 857, 1_200]) {
      for (const roll of [0, 0.25, 0.5, 0.75, 0.999]) {
        const ms = pickDominaPhotoTransitionMs(beat, () => roll)
        expect(ms).toBeGreaterThanOrEqual(10_000)
        expect(ms).toBeLessThanOrEqual(15_000)
        expect(ms % beat).toBe(0)
      }
    }
    expect(pickDominaPhotoTransitionMs(500, () => 0)).toBe(10_000)
    expect(pickDominaPhotoTransitionMs(500, () => 0.999)).toBe(15_000)
  })
})

