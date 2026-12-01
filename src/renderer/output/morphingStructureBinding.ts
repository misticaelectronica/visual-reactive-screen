// Legame di struttura fra due morphing durante il passaggio (disp. Capo
// Supremo 2026-11-28: «permetti ai morphing di legarsi alle strutture degli
// altri morphing in fase di transizione»).
//
// Non è una dissolvenza: il morphing entrante affiora prima soltanto dentro
// le strutture luminose di quello uscente (ne prende la forma); verso la
// fine quello uscente sopravvive soltanto dentro le strutture del nuovo.
// Lavora sulle tele già disegnate dai due algoritmi, senza toccarne la
// grammatica: la luminanza di una tela diventa la maschera dell'altra
// (filtro SVG `luminanceToAlpha`), a metà risoluzione.
//
// Check Camera: nessun moto del quadro, solo maschere sulla materia.
// Check Costo: due tele a metà risoluzione, quattro `drawImage` per frame,
// solo durante il passaggio. Si toglie da sola se non viene più aggiornata.

const FILTER_ID = 'mevrs-morphing-luminance-alpha'
const STALE_MS = 600
const RESOLUTION = 0.5

export type MorphingStructureBinding = {
  /** `progress` in [0,1] del passaggio. */
  update(progress: number): void
  destroy(): void
}

function ensureLuminanceFilter(): void {
  if (document.getElementById(FILTER_ID)) return
  const ns = 'http://www.w3.org/2000/svg'
  const svg = document.createElementNS(ns, 'svg')
  svg.setAttribute('width', '0')
  svg.setAttribute('height', '0')
  svg.style.position = 'absolute'
  svg.style.pointerEvents = 'none'
  const filter = document.createElementNS(ns, 'filter')
  filter.setAttribute('id', FILTER_ID)
  filter.setAttribute('color-interpolation-filters', 'sRGB')
  const matrix = document.createElementNS(ns, 'feColorMatrix')
  matrix.setAttribute('type', 'luminanceToAlpha')
  filter.appendChild(matrix)
  svg.appendChild(filter)
  document.body.appendChild(svg)
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, Number.isFinite(value) ? value : 0))
}

/** Peso del morphing entrante legato alle strutture di quello uscente. */
export function incomingBindingWeight(progress: number): number {
  return Math.sin(clamp01(progress / 0.75) * Math.PI) * 0.85
}

/** Peso del morphing uscente legato alle strutture di quello entrante. */
export function outgoingBindingWeight(progress: number): number {
  return Math.sin(clamp01((progress - 0.3) / 0.7) * Math.PI) * 0.55
}

export function createMorphingStructureBinding(
  container: HTMLElement,
  outgoing: HTMLCanvasElement,
  incoming: HTMLCanvasElement,
): MorphingStructureBinding | null {
  ensureLuminanceFilter()
  const layer = (name: string) => {
    const canvas = document.createElement('canvas')
    canvas.dataset.morphingStructureBinding = name
    Object.assign(canvas.style, {
      position: 'absolute',
      inset: '0',
      width: '100%',
      height: '100%',
      pointerEvents: 'none',
      mixBlendMode: 'screen',
      opacity: '0',
    })
    container.appendChild(canvas)
    return canvas
  }
  const incomingOnOutgoing = layer('entrante-su-uscente')
  const outgoingOnIncoming = layer('uscente-su-entrante')
  const ctxA = incomingOnOutgoing.getContext('2d')
  const ctxB = outgoingOnIncoming.getContext('2d')
  if (!ctxA || !ctxB) {
    incomingOnOutgoing.remove()
    outgoingOnIncoming.remove()
    return null
  }

  let destroyed = false
  let lastUpdateAt = performance.now()
  let watchdog = 0

  const destroy = () => {
    if (destroyed) return
    destroyed = true
    window.clearInterval(watchdog)
    incomingOnOutgoing.remove()
    outgoingOnIncoming.remove()
  }
  // Un passaggio scartato senza conclusione non deve lasciare una tela ferma.
  watchdog = window.setInterval(() => {
    if (performance.now() - lastUpdateAt > STALE_MS || !outgoing.isConnected || !incoming.isConnected) destroy()
  }, STALE_MS)

  const bind = (
    ctx: CanvasRenderingContext2D,
    target: HTMLCanvasElement,
    structure: HTMLCanvasElement,
    source: HTMLCanvasElement,
  ) => {
    const width = Math.max(1, Math.round((container.clientWidth || window.innerWidth) * RESOLUTION))
    const height = Math.max(1, Math.round((container.clientHeight || window.innerHeight) * RESOLUTION))
    if (target.width !== width || target.height !== height) {
      target.width = width
      target.height = height
    }
    ctx.globalCompositeOperation = 'source-over'
    ctx.clearRect(0, 0, width, height)
    if (structure.width === 0 || source.width === 0) return
    ctx.filter = `url(#${FILTER_ID})`
    ctx.drawImage(structure, 0, 0, width, height)
    ctx.filter = 'none'
    ctx.globalCompositeOperation = 'source-in'
    ctx.drawImage(source, 0, 0, width, height)
    ctx.globalCompositeOperation = 'source-over'
  }

  return {
    update(progress) {
      if (destroyed) return
      lastUpdateAt = performance.now()
      const inWeight = incomingBindingWeight(progress)
      const outWeight = outgoingBindingWeight(progress)
      incomingOnOutgoing.style.opacity = String(inWeight)
      outgoingOnIncoming.style.opacity = String(outWeight)
      if (inWeight > 0.01) bind(ctxA, incomingOnOutgoing, outgoing, incoming)
      if (outWeight > 0.01) bind(ctxB, outgoingOnIncoming, incoming, outgoing)
      if (progress >= 1) destroy()
    },
    destroy,
  }
}
