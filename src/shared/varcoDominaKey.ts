// VARCO DOMINA (PIANO-067, brief §2, nota del Vicario §6): `D` + `D` è un
// solo evento intenzionale. Le pressioni arrivano già senza autorepeat (il
// mittente scarta `event.repeat`); qui si riconosce solo la coppia.
//
// Una coppia riconosciuta azzera lo stato: una terza pressione ravvicinata
// non forma una seconda coppia con la seconda, quindi non si accumulano
// richieste capaci di riaprire il varco da sole.

export const DOMINA_DOUBLE_PRESS_WINDOW_MS = 450

export type DominaKeyDetector = {
  // Vero quando questa pressione chiude una coppia.
  press(now: number): boolean
  reset(): void
}

export function createDominaKeyDetector(
  windowMs: number = DOMINA_DOUBLE_PRESS_WINDOW_MS,
): DominaKeyDetector {
  let firstAt: number | null = null
  return {
    press(now) {
      if (firstAt !== null && now - firstAt >= 0 && now - firstAt <= windowMs) {
        firstAt = null
        return true
      }
      firstAt = now
      return false
    },
    reset() {
      firstAt = null
    },
  }
}

// Solo `D` senza modificatori: Maiusc+D, Cmd+D e simili restano liberi.
export function isDominaKey(event: {
  key: string
  code?: string
  repeat?: boolean
  shiftKey?: boolean
  ctrlKey?: boolean
  altKey?: boolean
  metaKey?: boolean
}): boolean {
  if (event.repeat) return false
  if (event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return false
  return event.code === 'KeyD' || event.key === 'd' || event.key === 'D'
}
