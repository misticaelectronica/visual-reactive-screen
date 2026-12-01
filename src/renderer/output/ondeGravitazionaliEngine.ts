import type { AppSettings, BandEnergies } from '@shared/types'

// VIAGGIO NELLE ONDE GRAVITAZIONALI — motore del morphing (PIANO-071; brief
// Visual `team/briefs/brief-onde-gravitazionali-2026-11-28.md`, nota del
// Vicario `team/briefs/nota-vicario-onde-gravitazionali-2026-11-28.md`).
//
// Modulo puro, senza WebGL: calcola lo stato del campo ondulatorio che il
// disegno (`ondeGravitazionaliMorphingCanvas.ts`) trasforma in geometria.
//
// Geometria (nota §3). Il campo È lo spazio attraversato: una superficie di
// rivoluzione attorno a un asse che parte dietro l'osservatore, si stringe in
// una strozzatura centrale e si riapre in una seconda imboccatura lontana.
// Le onde sono le linee di uguale fase di un'unica funzione d'onda su quella
// superficie: la stessa fase decide dove sta l'anello, quanto la superficie
// si increspa e dove si concentra la luce. Compressione, propagazione,
// curvatura e distensione modificano tutte la stessa funzione, quindi non
// sono anelli indipendenti che scorrono.
//
// Camera (nota §2, nessuna deroga). La camera non si muove mai. Il viaggio è
// la propagazione della fase (`travelPhase`): le creste scorrono lungo la
// superficie verso l'osservatore. La respirazione non è una scala del quadro:
// la contrazione nasce alla strozzatura e si propaga verso le due ali con un
// ritardo (storia della compressione), attenuandosi fino a zero
// sull'imboccatura vicina, cioè sui bordi dello schermo.
//
// Tre scale temporali (nota §4), tutte contate in battiti interni e con
// confini estratti a caso, mai coincidenti (`avoidCoincidence`):
// - breve 1–4 battiti: direzione e intensità della luce che scorre, arco
//   degli anelli, spinta dello slittamento;
// - media 8–32 battiti: avanzamento / sospensione e compressione;
// - lunga 64–256 battiti: configurazione del campo (le cinque varianti della
//   nota §5 più la sesta dalla foto del Capo Supremo) raggiunta per interpolazione continua dei parametri, senza reset.
//
// Colore: segue i colori dinamici e le impostazioni di alto livello
// (disposizione del Capo Supremo 2026-11-28, supera la monocromia fissa della
// nota §8); il disegno li legge da `settings`.
//
// Musica (nota §6): low = compressione, espansione e richiamo centrale;
// lowMid = densità delle onde, spessore e tensione; mid = curvatura,
// slittamento, asimmetrie vive; high = brillantezza, definizione, scintillio;
// beat = impulso di propagazione (onda di luce e micro-stretta che partono
// dal centro) e accelerazione morbida dell'attraversamento; pressione
// percettiva = intensità complessiva dell'attraversamento.
//
// Silenzio (nota §7): nessun beat artificiale. Il tempo interno rallenta con
// inerzia fino a un minimo quasi fermo; l'attraversamento cala fino alla
// sospensione; la configurazione resta quella raggiunta e la luce resta
// tenue. Alla ripresa il campo continua dallo stato raggiunto.

export type OndeVariantId =
  | 'tunnel-simmetrico'
  | 'campo-respirante'
  | 'strozzatura-gravitazionale'
  | 'onde-in-deriva'
  | 'attraversamento-profondo'
  | 'doppia-imboccatura'

export const ONDE_VARIANTS: readonly OndeVariantId[] = [
  'tunnel-simmetrico',
  'campo-respirante',
  'strozzatura-gravitazionale',
  'onde-in-deriva',
  'attraversamento-profondo',
  // Sesta configurazione, dalla foto di riferimento consegnata dal Capo
  // Supremo il 2026-11-28: asse orizzontale, strozzatura puntiforme.
  'doppia-imboccatura',
]

/** Parametri geometrici e dinamici di una configurazione del campo. */
export type OndeFieldParams = {
  /** Raggio della strozzatura (unità mondo). */
  throat: number
  /** Raggio dell'imboccatura vicina (avvolge l'osservatore). */
  mouth: number
  /** Apertura relativa dell'imboccatura lontana. */
  farOpen: number
  /** Esponente del profilo: alto = strozzatura più tesa. */
  profileExp: number
  /** Numero di onde lungo l'intero asse. */
  rings: number
  /** Esponente della fase: < 1 addensa le onde verso il centro. */
  ringQ: number
  /** Semilarghezza della cresta luminosa (frazione di onda). */
  ringWidth: number
  /** Ellitticità della sezione (larghezza/altezza). */
  ellipticity: number
  /** Squilibrio fra l'ala sinistra e l'ala destra. */
  wing: number
  /** Torsione lieve, speculare fra le due ali (radianti all'imboccatura). */
  twist: number
  /** Flessione dell'asse attorno alla strozzatura (unità mondo). */
  bend: number
  /** Slittamento: deformazione angolare locale (frazione del raggio). */
  slip: number
  /** Lunghezza dell'asse (profondità del campo). */
  depth: number
  /** Onde attraversate per battito a regime pieno. */
  travel: number
  /** Ampiezza della respirazione comandata dal low. */
  breath: number
  /** Intensità dei flussi di luce lungo l'asse. */
  lines: number
  /** Nebbia luminosa della superficie. */
  haze: number
  /** Quanto l'ala lontana tende al colore intenso (0–1, lieve). */
  farTint: number
  /** Quanto l'ala vicina tende al colore base (0–1, lieve). */
  nearTint: number
  /**
   * Disposizione del campo: 0 = asse lungo lo sguardo (l'osservatore sta
   * dentro l'imboccatura vicina); 1 = asse orizzontale davanti
   * all'osservatore, le due imboccature a sinistra e a destra (foto).
   * Valori intermedi: metamorfosi continua fra le due disposizioni.
   */
  side: number
  /** Secondi impiegati dalla contrazione per arrivare dalle ali al bordo. */
  lag: number
  /** Quanto gli anelli si spezzano in archi. */
  arc: number
}

const PARAM_KEYS: readonly (keyof OndeFieldParams)[] = [
  'throat', 'mouth', 'farOpen', 'profileExp', 'rings', 'ringQ', 'ringWidth', 'ellipticity', 'wing',
  'twist', 'bend', 'slip', 'depth', 'travel', 'breath', 'lines', 'haze', 'farTint', 'nearTint', 'lag', 'arc', 'side',
]

export const ONDE_VARIANT_PARAMS: Record<OndeVariantId, OndeFieldParams> = {
  // A — leggibile, perfettamente centrato, fortemente ipnotico.
  'tunnel-simmetrico': {
    throat: 0.55, mouth: 6.2, farOpen: 1.7, profileExp: 1.7, rings: 34, ringQ: 0.85, ringWidth: 0.07,
    ellipticity: 1.12, wing: 0, twist: 0, bend: 0, slip: 0.02, depth: 26, travel: 0.5, breath: 0.6,
    lines: 0.55, haze: 0.6, farTint: 0.05, nearTint: 0.1, lag: 2.2, arc: 0.55, side: 0,
  },
  // B — più morbido e più largo, espansioni ampie e lente.
  'campo-respirante': {
    throat: 0.95, mouth: 7.0, farOpen: 1.9, profileExp: 1.25, rings: 24, ringQ: 0.95, ringWidth: 0.095,
    ellipticity: 1.38, wing: 0.05, twist: 0, bend: 0.15, slip: 0.05, depth: 22, travel: 0.32, breath: 1.0,
    lines: 0.35, haze: 0.8, farTint: 0.12, nearTint: 0.05, lag: 3.0, arc: 0.7, side: 0,
  },
  // C — centro più contratto, tensione del punto di convergenza.
  'strozzatura-gravitazionale': {
    throat: 0.22, mouth: 6.0, farOpen: 1.5, profileExp: 2.3, rings: 40, ringQ: 0.7, ringWidth: 0.06,
    ellipticity: 1.08, wing: 0, twist: 0.08, bend: 0, slip: 0.03, depth: 26, travel: 0.45, breath: 0.8,
    lines: 0.7, haze: 0.5, farTint: 0.08, nearTint: 0.02, lag: 1.8, arc: 0.5, side: 0,
  },
  // D — la simmetria si mantiene ma il campo slitta e si torce leggermente.
  'onde-in-deriva': {
    throat: 0.55, mouth: 6.4, farOpen: 1.8, profileExp: 1.6, rings: 30, ringQ: 0.85, ringWidth: 0.075,
    ellipticity: 1.3, wing: 0.22, twist: 0.35, bend: 0.9, slip: 0.1, depth: 25, travel: 0.4, breath: 0.65,
    lines: 0.5, haze: 0.6, farTint: 0.1, nearTint: 0.12, lag: 2.6, arc: 0.75, side: 0,
  },
  // E — più viaggio in avanti, maggiore percezione di entrare nello spazio.
  'attraversamento-profondo': {
    throat: 0.45, mouth: 6.0, farOpen: 2.2, profileExp: 1.45, rings: 38, ringQ: 0.9, ringWidth: 0.065,
    ellipticity: 1.15, wing: 0.03, twist: 0.05, bend: 0.25, slip: 0.03, depth: 36, travel: 0.85, breath: 0.55,
    lines: 0.8, haze: 0.55, farTint: 0.04, nearTint: 0.15, lag: 2.0, arc: 0.5, side: 0,
  },
  // F — dalla foto: asse orizzontale, strozzatura quasi puntiforme al centro,
  // due imbuti verso sinistra e destra con anelli ellittici in prospettiva
  // addensati verso il centro, flussi di luce larghi a ventaglio.
  'doppia-imboccatura': {
    throat: 0.04, mouth: 5.6, farOpen: 1.0, profileExp: 1.0, rings: 36, ringQ: 0.6, ringWidth: 0.1,
    ellipticity: 1.0, wing: 0, twist: 0, bend: 0, slip: 0.03, depth: 26, travel: 0.4, breath: 0.7,
    lines: 0.45, haze: 0.75, farTint: 0.1, nearTint: 0.1, lag: 2.4, arc: 0.15, side: 1,
  },
}

/** Scale temporali (nota §4), in battiti interni. */
export const ONDE_SHORT_BEATS = { min: 1, max: 4 } as const
export const ONDE_MEDIUM_BEATS = { min: 8, max: 32 } as const
export const ONDE_LONG_BEATS = { min: 64, max: 256 } as const
/** Durata della metamorfosi verso una nuova configurazione (dentro la scala lunga). */
const MORPH_BEATS = { min: 24, max: 48 } as const
/** Distanza minima fra i confini di due scale diverse. */
export const ONDE_MIN_BOUNDARY_GAP = 0.75

/** Storia della compressione/impulso: campioni e intervallo (s). */
export const ONDE_HISTORY_SIZE = 64
export const ONDE_HISTORY_DT = 0.05
export const ONDE_HISTORY_SPAN = ONDE_HISTORY_SIZE * ONDE_HISTORY_DT
/** Periodo di avvolgimento della fase: multiplo del periodo dell'hash degli archi. */
export const ONDE_PHASE_WRAP = 64

const SILENT_LIFE_RATE = 0.02 // battiti interni al secondo nel silenzio profondo
const SILENT_DECAY_S = 6
const TRAVEL_RESIDUAL = 0.003 // onde/s nel silenzio: sospensione, non fermo meccanico
const FLOW_RESIDUAL = 0.01 // scorrimento residuo della luce (non geometria)
const RESIDUAL_LIGHT = 0.32
const MAX_DT = 0.1

type Profile = {
  attack: number
  release: number
  smoothing: number
  beatGain: number
}

function profileOf(profile: AppSettings['motionProfile'] | undefined): Profile {
  // techno: impulso più marcato ma clampato; ambient: smoothing alto,
  // transienti ridotti; dub: elastico, release flessibile.
  if (profile === 'techno') return { attack: 0.07, release: 0.38, smoothing: 0.14, beatGain: 1.25 }
  if (profile === 'ambient') return { attack: 0.5, release: 1.6, smoothing: 0.7, beatGain: 0.45 }
  return { attack: 0.12, release: 0.65, smoothing: 0.28, beatGain: 1 }
}

export type OndeStepInput = {
  /** Secondi reali dall'ultimo passo. */
  dt: number
  /** Battiti avanzati dall'ultimo passo (0 senza ritmo attivo). */
  beatStep: number
  musicalPosition: number
  /** Ritmo attivo (`brainRhythm.active`): energia sufficiente per la geometria. */
  musical: boolean
  beat: boolean
  /** Accento del battito (`brainRhythm.beatPulse`, 0–1). */
  beatPulse: number
  bands: BandEnergies
  /** Pressione percettiva in [0,1], `null` se il regime non è ancora risolto. */
  pressure: number | null
  profile?: AppSettings['motionProfile']
}

/** Stato del campo letto dal disegno a ogni frame. */
export type OndeFieldState = OndeFieldParams & {
  /** Fase dell'attraversamento (onde), avvolta su `ONDE_PHASE_WRAP`. */
  travelPhase: number
  /** Velocità corrente dell'attraversamento (onde/s). */
  travelSpeed: number
  /** Fase della luce che scorre lungo l'asse (avvolta su 1). */
  flowPhase: number
  /** Spessore della materia luminosa (moltiplica `ringWidth`). */
  thickness: number
  /** Increspatura della superficie sulle creste (tensione). */
  ripple: number
  /** Definizione dei bordi (0–1, high). */
  definition: number
  /** Scintillio (0–1, high). */
  sparkle: number
  /** Indice dello scintillio, a ottavi di battito. */
  sparkleStep: number
  /** Luminosità complessiva. */
  brightness: number
  /** Fase della flessione dell'asse (radianti). */
  bendPhase: number
  /** Fase dello slittamento angolare (radianti). */
  slipPhase: number
  /** Taglio della fase sugli anelli: le onde slittano e si inclinano. */
  shear: number
  /** Fase degli archi (radianti). */
  arcPhase: number
}

export type OndeEngine = {
  step(input: OndeStepInput): void
  readonly state: OndeFieldState
  /** Storia RG (compressione, impulso) 0–255, più recente all'indice 0. */
  readonly history: Uint8Array
  /** Frazione di campione già trascorsa dall'ultimo scorrimento (0–1). */
  readonly historyShift: number
  /** Pesi correnti delle sei configurazioni (somma 1). */
  readonly variantWeights: Readonly<Record<OndeVariantId, number>>
  /** Configurazione verso cui il campo sta andando (o in cui sta). */
  readonly variant: OndeVariantId
  /** Battiti interni trascorsi. */
  readonly lifeClock: number
  /** Battiti interni al secondo correnti. */
  readonly lifeRate: number
  /** Confini delle scale (battiti interni), per diagnosi e test. */
  readonly boundaries: { short: number; medium: number; long: number }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : min))
}

function clamp01(value: number): number {
  return clamp(value, 0, 1)
}

function smootherstep(t: number): number {
  const x = clamp01(t)
  return x * x * x * (x * (x * 6 - 15) + 10)
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Sposta un confine se cade troppo vicino a quello di un'altra scala: le tre
 * scale non ripartono mai insieme (nota §4).
 */
export function avoidCoincidence(end: number, others: readonly number[], gap = ONDE_MIN_BOUNDARY_GAP): number {
  let value = end
  for (let attempt = 0; attempt < 8; attempt += 1) {
    const clash = others.some((other) => Math.abs(other - value) < gap)
    if (!clash) return value
    value += gap * 1.5
  }
  return value
}

/**
 * Peso della deformazione propagata (respirazione) lungo l'asse, per |u| in
 * [0,1]: massimo alla strozzatura, nullo sull'imboccatura vicina (bordi dello
 * schermo). Il disegno usa la stessa formula (`ONDE_GLSL_FIELD`).
 */
export function ondeBreathEnvelope(absU: number): number {
  const a = clamp01(absU)
  const edge = a <= 0.55 ? 0 : a >= 0.92 ? 1 : ((a - 0.55) / 0.37) ** 2 * (3 - 2 * ((a - 0.55) / 0.37))
  return Math.exp(-a * 2) * (1 - edge)
}

type ChainSegment<T> = { from: T; to: T; start: number; end: number }

type ShortTarget = { flow: number; arc: number; slipKick: number }
type MediumTarget = { travelMod: number; compression: number; breathMod: number }

export function createOndeEngine(options: { seed?: number; initialVariant?: OndeVariantId } = {}): OndeEngine {
  const random = mulberry32(options.seed ?? 1)
  const range = (min: number, max: number) => min + random() * (max - min)

  const smooth: BandEnergies = { low: 0, lowMid: 0, mid: 0, high: 0 }
  let lowEnv = 0
  let pulseEnv = 0
  let activity = 0
  let lifeClock = 0
  let lifeRate = SILENT_LIFE_RATE
  let travelPhase = random() * ONDE_PHASE_WRAP
  let travelSpeed = 0
  let beatBoost = 0
  let flowPhase = random()
  let flowRate = 0
  let bendPhase = random() * Math.PI * 2
  let slipPhase = random() * Math.PI * 2
  let arcPhase = random() * Math.PI * 2
  let sparkleStep = 0
  let historyClock = 0

  // Scala lunga: configurazione del campo.
  const drawn = ONDE_VARIANTS[Math.floor(random() * ONDE_VARIANTS.length) % ONDE_VARIANTS.length]
  let variant: OndeVariantId = options.initialVariant ?? drawn
  const weights = Object.fromEntries(ONDE_VARIANTS.map((id) => [id, id === variant ? 1 : 0])) as Record<OndeVariantId, number>
  let weightsFrom = { ...weights }
  let longStart = 0
  let morphEnd = 0
  let longEnd = range(ONDE_LONG_BEATS.min, ONDE_LONG_BEATS.max) * 0.5 // prima metamorfosi un po' prima

  // Scale breve e media: catene di bersagli casuali interpolati.
  const pickShort = (): ShortTarget => ({ flow: range(-0.5, 1), arc: range(0.3, 1), slipKick: range(0, 1) })
  const pickMedium = (): MediumTarget => ({
    travelMod: random() < 0.22 ? range(0.25, 0.45) : range(0.6, 1.25),
    compression: range(-0.15, 0.45),
    breathMod: range(0.7, 1.2),
  })
  const firstShort = pickShort()
  const firstMedium = pickMedium()
  let shortSeg: ChainSegment<ShortTarget> = { from: firstShort, to: pickShort(), start: 0, end: 0 }
  let mediumSeg: ChainSegment<MediumTarget> = { from: firstMedium, to: pickMedium(), start: 0, end: 0 }
  mediumSeg.end = avoidCoincidence(range(ONDE_MEDIUM_BEATS.min, ONDE_MEDIUM_BEATS.max) * 0.6, [longEnd])
  shortSeg.end = avoidCoincidence(range(ONDE_SHORT_BEATS.min, ONDE_SHORT_BEATS.max), [longEnd, mediumSeg.end])

  const history = new Uint8Array(ONDE_HISTORY_SIZE * 4)
  const compHistory = new Float32Array(ONDE_HISTORY_SIZE)
  const pulseHistory = new Float32Array(ONDE_HISTORY_SIZE)

  const state = { ...ONDE_VARIANT_PARAMS[variant] } as OndeFieldState
  Object.assign(state, {
    travelPhase, travelSpeed: 0, flowPhase, thickness: 1, ripple: 0.04, definition: 0, sparkle: 0,
    sparkleStep: 0, brightness: RESIDUAL_LIGHT, bendPhase, slipPhase, shear: 0, arcPhase,
  })

  function lerpShort(seg: ChainSegment<ShortTarget>, t: number): ShortTarget {
    const k = smootherstep(t)
    return {
      flow: seg.from.flow + (seg.to.flow - seg.from.flow) * k,
      arc: seg.from.arc + (seg.to.arc - seg.from.arc) * k,
      slipKick: seg.from.slipKick + (seg.to.slipKick - seg.from.slipKick) * k,
    }
  }

  function lerpMedium(seg: ChainSegment<MediumTarget>, t: number): MediumTarget {
    const k = smootherstep(t)
    return {
      travelMod: seg.from.travelMod + (seg.to.travelMod - seg.from.travelMod) * k,
      compression: seg.from.compression + (seg.to.compression - seg.from.compression) * k,
      breathMod: seg.from.breathMod + (seg.to.breathMod - seg.from.breathMod) * k,
    }
  }

  function advanceScales(): void {
    // Scala lunga: nuova configurazione, mai la stessa due volte di seguito.
    if (lifeClock >= longEnd) {
      weightsFrom = { ...weights }
      const pool = ONDE_VARIANTS.filter((id) => id !== variant)
      variant = pool[Math.floor(random() * pool.length) % pool.length]
      longStart = lifeClock
      morphEnd = lifeClock + range(MORPH_BEATS.min, MORPH_BEATS.max)
      longEnd = avoidCoincidence(lifeClock + range(ONDE_LONG_BEATS.min, ONDE_LONG_BEATS.max), [mediumSeg.end, shortSeg.end])
    }
    if (lifeClock >= mediumSeg.end) {
      const from = lerpMedium(mediumSeg, 1)
      const start = lifeClock
      const end = avoidCoincidence(start + range(ONDE_MEDIUM_BEATS.min, ONDE_MEDIUM_BEATS.max), [longEnd, shortSeg.end])
      mediumSeg = { from, to: pickMedium(), start, end }
    }
    if (lifeClock >= shortSeg.end) {
      const from = lerpShort(shortSeg, 1)
      const start = lifeClock
      const end = avoidCoincidence(start + range(ONDE_SHORT_BEATS.min, ONDE_SHORT_BEATS.max), [longEnd, mediumSeg.end])
      shortSeg = { from, to: pickShort(), start, end }
    }
    // Metamorfosi: pesi interpolati in modo continuo, nessun reset.
    const k = morphEnd > longStart ? smootherstep((lifeClock - longStart) / (morphEnd - longStart)) : 1
    for (const id of ONDE_VARIANTS) {
      const target = id === variant ? 1 : 0
      weights[id] = weightsFrom[id] + (target - weightsFrom[id]) * k
    }
  }

  function blendedParams(): OndeFieldParams {
    const out = {} as OndeFieldParams
    for (const key of PARAM_KEYS) {
      let value = 0
      for (const id of ONDE_VARIANTS) value += ONDE_VARIANT_PARAMS[id][key] * weights[id]
      out[key] = value
    }
    return out
  }

  function pushHistory(dt: number, comp: number, pulse: number): void {
    compHistory[0] = comp
    pulseHistory[0] = pulse
    historyClock += dt
    while (historyClock >= ONDE_HISTORY_DT) {
      historyClock -= ONDE_HISTORY_DT
      compHistory.copyWithin(1, 0, ONDE_HISTORY_SIZE - 1)
      pulseHistory.copyWithin(1, 0, ONDE_HISTORY_SIZE - 1)
    }
    for (let index = 0; index < ONDE_HISTORY_SIZE; index += 1) {
      history[index * 4] = Math.round(clamp01(compHistory[index]) * 255)
      history[index * 4 + 1] = Math.round(clamp01(pulseHistory[index]) * 255)
      history[index * 4 + 2] = 0
      history[index * 4 + 3] = 255
    }
  }

  function step(input: OndeStepInput): void {
    const dt = clamp(input.dt, 0, MAX_DT)
    const profile = profileOf(input.profile)
    const musical = input.musical === true
    const beatStep = musical ? Math.max(0, input.beatStep) : 0

    // Bande lisciate per profilo; nel silenzio tendono a zero.
    const alpha = dt > 0 ? 1 - Math.exp(-dt / profile.smoothing) : 0
    for (const key of ['low', 'lowMid', 'mid', 'high'] as const) {
      const target = musical ? clamp01(input.bands[key] ?? 0) : 0
      smooth[key] += (target - smooth[key]) * alpha
    }
    const { lowMid, mid, high } = smooth
    // Low con attacco e rilascio propri: stringe e poi riapre con decisione.
    const lowTarget = musical ? clamp01(input.bands.low ?? 0) : 0
    const lowTau = lowTarget > lowEnv ? profile.attack : profile.release
    if (dt > 0) lowEnv += (lowTarget - lowEnv) * (1 - Math.exp(-dt / lowTau))
    // Impulso del battito: sale in fretta ma non di colpo, decade curvo.
    const pulseTarget = musical ? clamp01(input.beatPulse) * Math.min(1, profile.beatGain) : 0
    const pulseTau = pulseTarget > pulseEnv ? 0.045 : 0.32
    if (dt > 0) pulseEnv += (pulseTarget - pulseEnv) * (1 - Math.exp(-dt / pulseTau))

    // Regime percettivo: intensità complessiva dell'attraversamento.
    const pressure =
      input.pressure === null || !Number.isFinite(input.pressure)
        ? clamp01((smooth.low + lowMid + mid) * 0.9)
        : clamp01(input.pressure)
    const activityTarget = musical ? 0.4 + 0.6 * pressure : 0
    const activityTau = activityTarget > activity ? 1.5 : 6
    if (dt > 0) activity += (activityTarget - activity) * (1 - Math.exp(-dt / activityTau))

    // Tempo interno: in musica avanza a battiti, nel silenzio rallenta con
    // inerzia fino a un minimo quasi fermo (nessun beat simulato).
    if (musical && dt > 0) {
      lifeRate = beatStep / dt
    } else if (dt > 0) {
      lifeRate += (SILENT_LIFE_RATE - lifeRate) * (1 - Math.exp(-dt / SILENT_DECAY_S))
    }
    const lifeStep = musical ? beatStep : lifeRate * dt
    lifeClock += lifeStep
    advanceScales()
    const base = blendedParams()
    const shortNow = lerpShort(shortSeg, (lifeClock - shortSeg.start) / Math.max(1e-6, shortSeg.end - shortSeg.start))
    const mediumNow = lerpMedium(mediumSeg, (lifeClock - mediumSeg.start) / Math.max(1e-6, mediumSeg.end - mediumSeg.start))

    // Attraversamento: velocità legata al tempo interno, accelerazione morbida
    // sul battito (mai uno stacco: la spinta passa da un inseguimento).
    if (musical && input.beat) beatBoost += base.travel * 0.9 * profile.beatGain
    beatBoost = Math.min(beatBoost, base.travel * 2.2)
    if (dt > 0) beatBoost *= Math.exp(-dt / 0.45)
    const rateForTravel = musical ? lifeRate : Math.max(0, lifeRate - SILENT_LIFE_RATE)
    const travelTarget =
      rateForTravel * base.travel * mediumNow.travelMod * (0.45 + 0.75 * activity) * (0.85 + 0.3 * lowEnv) +
      (musical ? beatBoost * activity : 0) +
      TRAVEL_RESIDUAL
    const travelTau = travelTarget > travelSpeed ? 0.22 : musical ? 0.6 : 5
    if (dt > 0) travelSpeed += (travelTarget - travelSpeed) * (1 - Math.exp(-dt / travelTau))
    travelPhase = (travelPhase + travelSpeed * dt) % ONDE_PHASE_WRAP

    // Luce che scorre lungo l'asse: esce e rientra secondo la scala breve.
    const flowTarget = (musical ? lifeRate * 0.28 * shortNow.flow * (0.5 + activity) : 0) + FLOW_RESIDUAL
    if (dt > 0) flowRate += (flowTarget - flowRate) * (1 - Math.exp(-dt / (musical ? 0.5 : 4)))
    flowPhase = (((flowPhase + flowRate * dt) % 1) + 1) % 1

    // Curvatura viva: flessione e slittamento avanzano col tempo interno e col mid.
    bendPhase = (bendPhase + lifeStep * Math.PI * 2 * (0.012 + 0.04 * mid)) % (Math.PI * 2)
    slipPhase = (slipPhase + lifeStep * Math.PI * 2 * (0.03 + 0.14 * mid + 0.06 * shortNow.slipKick)) % (Math.PI * 2)
    arcPhase = (arcPhase + lifeStep * Math.PI * 2 * 0.02) % (Math.PI * 2)
    if (musical) sparkleStep = Math.floor(input.musicalPosition * 8)

    // Respirazione: la compressione nasce al centro e si propaga (storia).
    const breath = base.breath * mediumNow.breathMod
    const comp = clamp01(breath * (lowEnv * 0.85) + pulseEnv * 0.14 * base.breath)
    pushHistory(dt, comp, pulseEnv * activity)

    Object.assign(state, base)
    // Low: richiamo centrale, le onde si addensano verso la strozzatura.
    state.ringQ = clamp(base.ringQ - 0.22 * mediumNow.compression - 0.18 * lowEnv * base.breath, 0.5, 1.15)
    // LowMid: densità, spessore, tensione.
    state.rings = base.rings * (1 + 0.15 * (lowMid - 0.4))
    state.thickness = 0.8 + 0.6 * lowMid
    state.ripple = 0.025 + 0.09 * lowMid
    state.profileExp = base.profileExp + 0.25 * lowMid
    // Mid: curvatura, slittamento, asimmetrie vive.
    state.twist = base.twist + 0.12 * mid
    state.slip = base.slip + 0.1 * mid
    state.shear = 0.08 * mid + 0.04 * shortNow.slipKick * mid
    // Equilibrio fra le ali: segue la flessione (periodica, nessun salto).
    state.wing = base.wing * (0.6 + 0.4 * Math.sin(bendPhase)) + 0.05 * mid
    state.arc = clamp01(base.arc * shortNow.arc + 0.25 * mid)
    // High: finitura della materia.
    state.definition = high
    state.sparkle = high ** 1.5
    state.sparkleStep = sparkleStep
    state.brightness = (RESIDUAL_LIGHT + (1 - RESIDUAL_LIGHT) * activity) * (0.85 + 0.3 * high)
    state.travelPhase = travelPhase
    state.travelSpeed = travelSpeed
    state.flowPhase = flowPhase
    state.bendPhase = bendPhase
    state.slipPhase = slipPhase
    state.arcPhase = arcPhase
  }

  return {
    step,
    state,
    history,
    get historyShift() {
      return historyClock / ONDE_HISTORY_DT
    },
    variantWeights: weights,
    get variant() {
      return variant
    },
    get lifeClock() {
      return lifeClock
    },
    get lifeRate() {
      return lifeRate
    },
    get boundaries() {
      return { short: shortSeg.end, medium: mediumSeg.end, long: longEnd }
    },
  }
}
