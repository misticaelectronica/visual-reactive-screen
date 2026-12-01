// VARCO DOMINA — ciclo dichiarativo (PIANO-067, nota del Vicario §2).
//
// Questa tabella è l'unica sorgente di verità della dimensione attiva e
// dello stato dell'attraversamento: ogni fase dichiara come si esce
// (tempo o comando), quale fase segue, se accetta il doppio `D` e se vale
// la deroga Camera. Il controller e lo stage leggono lo stato da qui; non
// tengono timer o flag propri per il ciclo.
//
//   off → glitch → network → escape → black-hole → tunnel
//       → emergence → domina → (D+D) → return → off
//
// La data (brief §9–10) compare durante il tunnel e resta per tutta la
// dimensione: è uno stato dell'ingresso, non una fase.

export type DominaPhase =
  | 'off'
  | 'glitch'
  | 'network'
  | 'escape'
  | 'black-hole'
  | 'tunnel'
  | 'emergence'
  | 'domina'
  | 'return'

type PhaseSpec = {
  // Durata su orologio reale; null = resta finché arriva il comando.
  durationMs: number | null
  next: DominaPhase
  // Cosa fa il doppio `D` in questa fase (nota §6).
  onToggle: 'enter' | 'exit' | 'ignore'
  // Deroga Check Camera VARCO DOMINA (agents.md): solo viaggio e ritorno.
  cameraDeroga: boolean
  // La fase usa lo stage della rete neurale.
  usesStage: boolean
  // Le foto sono a schermo.
  showsPhotos: boolean
}

// Durate V1 (nota §5: 12–18 s di attraversamento, valori da collaudo).
export const DOMINA_CYCLE: Readonly<Record<DominaPhase, PhaseSpec>> = {
  off: { durationMs: null, next: 'glitch', onToggle: 'enter', cameraDeroga: false, usesStage: false, showsPhotos: false },
  glitch: { durationMs: 900, next: 'network', onToggle: 'ignore', cameraDeroga: true, usesStage: true, showsPhotos: false },
  network: { durationMs: 2_500, next: 'escape', onToggle: 'ignore', cameraDeroga: true, usesStage: true, showsPhotos: false },
  escape: { durationMs: 5_000, next: 'black-hole', onToggle: 'ignore', cameraDeroga: true, usesStage: true, showsPhotos: false },
  'black-hole': { durationMs: 3_200, next: 'tunnel', onToggle: 'ignore', cameraDeroga: true, usesStage: true, showsPhotos: false },
  tunnel: { durationMs: 4_800, next: 'emergence', onToggle: 'ignore', cameraDeroga: true, usesStage: true, showsPhotos: false },
  // Durata per ingresso (disp. Capo Supremo 2026-11-28): la connessione
  // dura 20–45 s, il riaffioramento ne occupa i tre quarti, poi la
  // connessione cade e si torna nella rete. Qui il valore di riferimento;
  // quello vero è `connectionMs`/`emergenceMs` del ciclo.
  emergence: { durationMs: 50_000, next: 'domina', onToggle: 'exit', cameraDeroga: false, usesStage: false, showsPhotos: true },
  domina: { durationMs: null, next: 'return', onToggle: 'exit', cameraDeroga: false, usesStage: false, showsPhotos: true },
  return: { durationMs: 2_600, next: 'off', onToggle: 'ignore', cameraDeroga: true, usesStage: true, showsPhotos: true },
}

export const DOMINA_PASSAGE_PHASES: readonly DominaPhase[] = ['glitch', 'network', 'escape', 'black-hole', 'tunnel']

export function dominaPassageDurationMs(): number {
  return DOMINA_PASSAGE_PHASES.reduce((sum, phase) => sum + (DOMINA_CYCLE[phase].durationMs ?? 0), 0)
}

// --- Destinazione temporale (brief §9, nota §13) --------------------------

// Sospesa dalla nota del Vicario «Nuove grammatiche di morphing»
// (2026-11-28, §2), RIPRISTINATA dal Capo Supremo lo stesso giorno: la data
// VHS torna in basso a sinistra dentro DOMINA (a destra nel tunnel).
export const DOMINA_DATE_OVERLAY_SUSPENDED = false

export const DOMINA_YEARS = [1997, 1998, 1999, 2000, 2001] as const

export type DominaDate = { day: number; month: number; year: number; hour: number; minute: number }

// Dal 1° giugno al 30 settembre (disp. Capo Supremo 2026-11-28): 122
// giorni possibili per anno.
const SUMMER_MONTHS: readonly [number, number][] = [[6, 30], [7, 31], [8, 31], [9, 30]]
const SUMMER_DAYS = SUMMER_MONTHS.reduce((sum, [, days]) => sum + days, 0)

// Ore sempre notturne (disp. Capo Supremo 2026-11-28): dalle 22:00 alle 04:59.
export const DOMINA_NIGHT_HOURS = [22, 23, 0, 1, 2, 3, 4] as const

export function pickDominaDate(random: () => number = Math.random): DominaDate {
  const yearIndex = Math.min(DOMINA_YEARS.length - 1, Math.floor(random() * DOMINA_YEARS.length))
  let dayOfSummer = Math.min(SUMMER_DAYS - 1, Math.floor(random() * SUMMER_DAYS))
  const hour = DOMINA_NIGHT_HOURS[Math.min(DOMINA_NIGHT_HOURS.length - 1, Math.floor(random() * DOMINA_NIGHT_HOURS.length))]
  const minute = Math.min(59, Math.floor(random() * 60))
  const year = DOMINA_YEARS[yearIndex]
  for (const [month, days] of SUMMER_MONTHS) {
    if (dayOfSummer < days) return { day: dayOfSummer + 1, month, year, hour, minute }
    dayOfSummer -= days
  }
  return { day: 30, month: 9, year, hour, minute }
}

// Formato OSD (disp. Capo Supremo 2026-11-28): `15.06.1999 - 01:37`.
export function formatDominaDate(date: DominaDate): string {
  const two = (value: number) => String(value).padStart(2, '0')
  return `${two(date.day)}.${two(date.month)}.${date.year} - ${two(date.hour)}:${two(date.minute)}`
}

// --- Connessione (disp. Capo Supremo 2026-11-28) --------------------------

// +30 s su entrambi gli estremi (disp. Capo Supremo 2026-11-28; prima 20–45).
export const DOMINA_CONNECTION_MIN_S = 50
export const DOMINA_CONNECTION_MAX_S = 75
// Quota della connessione occupata dal riaffioramento.
export const DOMINA_EMERGENCE_SHARE = 0.75

// Secondi interi, estremi inclusi: il conto alla rovescia parte da lì.
export function pickDominaConnectionMs(random: () => number = Math.random): number {
  const span = DOMINA_CONNECTION_MAX_S - DOMINA_CONNECTION_MIN_S + 1
  return (DOMINA_CONNECTION_MIN_S + Math.min(span - 1, Math.floor(random() * span))) * 1000
}

// --- Riaffioramento (brief §12–14, nota §11) ------------------------------

export type DominaPerception = {
  opacity: number
  blurPx: number
  saturation: number
  contrast: number
  brightness: number
}

const smoothstep = (edge0: number, edge1: number, value: number) => {
  const t = Math.max(0, Math.min(1, (value - edge0) / (edge1 - edge0)))
  return t * t * (3 - 2 * t)
}

// `progress` 0..1 appartiene alla dimensione, non alla foto: il cambio foto
// non lo tocca. Curve continue, senza soglie: le quattro condizioni del
// brief §13 (0–10, 10–25, 25–40, 40–50 s) sono tratti della stessa curva.
// La «distanza» è percettiva (sfocatura, contrasto, opacità), non una scala:
// un movimento globale della foto richiede un'autorizzazione Visual (nota §4).
export function dominaPerception(progress: number, maxBlurPx: number): DominaPerception {
  const p = Math.max(0, Math.min(1, progress))
  // Foto piena e nitida già a metà del tratto (disp. Capo Supremo
  // 2026-11-28: «si deve vedere bene il raster»).
  const clarity = smoothstep(0, 0.7, p)
  return {
    opacity: 0.05 + 0.95 * smoothstep(0, 0.6, p),
    blurPx: maxBlurPx * (1 - clarity) ** 1.4,
    saturation: 0.12 + 0.88 * smoothstep(0.08, 0.6, p),
    contrast: 0.5 + 0.5 * smoothstep(0.04, 0.62, p),
    brightness: 0.62 + 0.38 * smoothstep(0, 0.55, p),
  }
}

// --- Mazzo fotografico (nota §12) -----------------------------------------

// Estrazione casuale senza reinserimento; a mazzo esaurito si rimescola,
// evitando di ripetere subito l'ultima uscita quando ce n'è più di una.
export type DominaDeck = {
  next(): string | null
  exclude(name: string): void
  size(): number
}

export function createDominaDeck(names: readonly string[], random: () => number = Math.random): DominaDeck {
  const pool = [...new Set(names)]
  let queue: string[] = []
  let last: string | null = null
  const refill = () => {
    queue = [...pool]
    for (let i = queue.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1))
      ;[queue[i], queue[j]] = [queue[j], queue[i]]
    }
    if (queue.length > 1 && queue[queue.length - 1] === last) {
      ;[queue[0], queue[queue.length - 1]] = [queue[queue.length - 1], queue[0]]
    }
  }
  return {
    next() {
      if (pool.length === 0) return null
      if (queue.length === 0) refill()
      last = queue.pop() ?? null
      return last
    },
    exclude(name) {
      const index = pool.indexOf(name)
      if (index >= 0) pool.splice(index, 1)
      queue = queue.filter((item) => item !== name)
    },
    size() {
      return pool.length
    },
  }
}

// --- Stato del ciclo -------------------------------------------------------

export type DominaCycleState = {
  phase: DominaPhase
  // Tempo trascorso nella fase e avanzamento 0..1 (1 per fasi senza durata).
  elapsedMs: number
  progress: number
  // Riaffioramento della dimensione: 0 al primo istante di `emergence`, 1
  // dalla fine dei 50 s in poi. Sopravvive a qualunque cambio foto.
  emergence: number
  date: DominaDate | null
  // Tempo alla caduta della connessione durante emergence/domina; null altrove.
  connectionRemainingMs: number | null
}

export type DominaToggleResult = 'enter' | 'exit' | 'ignored'

export type DominaCycle = {
  // Doppio `D`: entra, esce o viene ignorato secondo la fase.
  toggle(now: number): DominaToggleResult
  // Uscita senza comando (materiale perso): solo da fasi che accettano l'uscita.
  forceReturn(now: number): boolean
  // Avanza il tempo; ritorna le fasi in cui si è entrati in questo passo.
  step(now: number): DominaPhase[]
  state(now: number): DominaCycleState
  phase(): DominaPhase
  isActive(): boolean
}

export function createDominaCycle(random: () => number = Math.random): DominaCycle {
  let phase: DominaPhase = 'off'
  let phaseStartedAt = 0
  let emergenceStartedAt: number | null = null
  let date: DominaDate | null = null
  let connectionMs = 0
  let emergenceMs = DOMINA_CYCLE.emergence.durationMs ?? 50_000

  const durationOf = (current: DominaPhase): number | null => {
    if (current === 'emergence') return emergenceMs
    if (current === 'domina') return connectionMs - emergenceMs
    return DOMINA_CYCLE[current].durationMs
  }

  const enter = (next: DominaPhase, at: number) => {
    phase = next
    phaseStartedAt = at
    if (next === 'emergence') emergenceStartedAt = at
    if (next === 'off') {
      emergenceStartedAt = null
      date = null
    }
  }

  return {
    toggle(now) {
      const action = DOMINA_CYCLE[phase].onToggle
      if (action === 'enter') {
        date = pickDominaDate(random)
        connectionMs = pickDominaConnectionMs(random)
        emergenceMs = Math.round(connectionMs * DOMINA_EMERGENCE_SHARE)
        enter('glitch', now)
        return 'enter'
      }
      if (action === 'exit') {
        enter('return', now)
        return 'exit'
      }
      return 'ignored'
    },
    forceReturn(now) {
      if (DOMINA_CYCLE[phase].onToggle !== 'exit') return false
      enter('return', now)
      return true
    },
    step(now) {
      const entered: DominaPhase[] = []
      // Più fasi nello stesso passo solo dopo un fermo lungo: ognuna parte
      // dalla fine esatta della precedente.
      for (let guard = 0; guard < 12; guard++) {
        const duration = durationOf(phase)
        if (duration === null || now - phaseStartedAt < duration) break
        const next = DOMINA_CYCLE[phase].next
        enter(next, phaseStartedAt + duration)
        entered.push(next)
      }
      return entered
    },
    state(now) {
      const duration = durationOf(phase)
      const elapsedMs = Math.max(0, now - phaseStartedAt)
      let emergence = 0
      if (phase === 'domina') emergence = 1
      else if (emergenceStartedAt !== null) emergence = Math.min(1, Math.max(0, (now - emergenceStartedAt) / Math.max(1, emergenceMs)))
      return {
        phase,
        elapsedMs,
        progress: duration === null ? 1 : Math.min(1, elapsedMs / duration),
        emergence,
        date,
        connectionRemainingMs:
          (phase === 'emergence' || phase === 'domina') && emergenceStartedAt !== null
            ? Math.max(0, connectionMs - (now - emergenceStartedAt))
            : null,
      }
    },
    phase() {
      return phase
    },
    isActive() {
      return phase !== 'off'
    },
  }
}

// --- Comparsa delle foto in DOMINA (disp. Capo Supremo 2026-11-28) --------
//
// Il tempo in cui una foto arriva all'opacità piena: casuale fra 10 e 15 s
// (prima 6–9 s, come i fotogrammi delle storie), a battiti interi perché il
// cambio resti sul ritmo, mai sotto i 10 né sopra i 15.
export const DOMINA_PHOTO_TRANSITION_MIN_MS = 10_000
export const DOMINA_PHOTO_TRANSITION_MAX_MS = 15_000

export function pickDominaPhotoTransitionMs(beatDurationMs: number, random: () => number = Math.random): number {
  const beat = Math.max(260, Math.min(1_200, beatDurationMs))
  const target = DOMINA_PHOTO_TRANSITION_MIN_MS
    + random() * (DOMINA_PHOTO_TRANSITION_MAX_MS - DOMINA_PHOTO_TRANSITION_MIN_MS)
  const minBeats = Math.ceil(DOMINA_PHOTO_TRANSITION_MIN_MS / beat)
  const maxBeats = Math.floor(DOMINA_PHOTO_TRANSITION_MAX_MS / beat)
  const beats = Math.max(minBeats, Math.min(maxBeats, Math.round(target / beat)))
  return beats * beat
}

