/**
 * Seconda passata sui volti (PIANO-063). Modulo puro, senza import: lo usano
 * il runtime SD 1.5 nel worker e lo script di prova fuori dall'app.
 *
 * Flusso: YuNet trova i volti (anche piccoli, a tasselli ingranditi) → per
 * ogni volto un ritaglio quadrato con il suo contesto → img2img a forza bassa
 * → il ritaglio rigenerato torna alla misura originale e sostituisce soltanto
 * l'ovale del viso, con bordo sfumato.
 */

export type RgbaImage = {
  width: number
  height: number
  data: Uint8ClampedArray
}

export type FaceDetectionTile = {
  /** Regione sorgente in pixel dell'immagine. */
  x: number
  y: number
  width: number
  height: number
  /** Pixel di ingresso del rilevatore per pixel sorgente. */
  scale: number
}

export type FaceBox = {
  x: number
  y: number
  width: number
  height: number
  score: number
}

export type FaceCrop = {
  x: number
  y: number
  size: number
}

export type FaceDetailConfig = {
  /** Lato dell'ingresso fisso di YuNet 2023mar. */
  detectorInputSize: number
  /** Ingrandimento dei tasselli per i volti piccoli. */
  tileZoom: number
  scoreThreshold: number
  nmsIouThreshold: number
  /** Lato minimo del volto in pixel dell'immagine finale. */
  minimumFacePx: number
  /** Oltre questo lato il volto è già leggibile: la passata costerebbe senza guadagno. */
  maximumFacePx: number
  maximumFaces: number
  /** Lato del ritaglio rispetto al lato del volto. */
  contextScale: number
  /** Lato dell'immagine su cui gira l'img2img (multiplo di 64). */
  refineSize: number
  refineTotalSteps: number
  /** Quota del rumore reintrodotta: bassa tiene posa, luce e colori. */
  refineStrength: number
  /** Raggi dell'ovale rispetto al riquadro del volto. */
  maskRadiusScale: number
  /** Sfumatura del bordo, in frazione del raggio. */
  maskFeather: number
}

export const DEFAULT_FACE_DETAIL_CONFIG: FaceDetailConfig = {
  detectorInputSize: 640,
  tileZoom: 2,
  // Su 96 raster: volti veri quasi tutti ≥ 0,83, nuche di figure di spalle
  // a 0,72–0,75. Rigenerare una nuca disegnerebbe un viso al suo posto.
  scoreThreshold: 0.8,
  nmsIouThreshold: 0.3,
  minimumFacePx: 10,
  // Nella prova: volti da 89 e 181 px quasi invariati dopo la passata.
  maximumFacePx: 140,
  maximumFaces: 2,
  contextScale: 2.6,
  refineSize: 384,
  refineTotalSteps: 16,
  refineStrength: 0.4,
  maskRadiusScale: 0.62,
  maskFeather: 0.45,
}

const YUNET_STRIDES = [8, 16, 32] as const

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

/**
 * Un passaggio sull'intero quadro per i volti grandi, poi tasselli ingranditi
 * con sovrapposizione per quelli piccoli.
 */
export function planFaceDetectionTiles(
  width: number,
  height: number,
  config: Pick<FaceDetailConfig, 'detectorInputSize' | 'tileZoom'> = DEFAULT_FACE_DETAIL_CONFIG,
): FaceDetectionTile[] {
  const input = config.detectorInputSize
  const tiles: FaceDetectionTile[] = [{
    x: 0,
    y: 0,
    width,
    height,
    scale: input / Math.max(width, height),
  }]
  const side = Math.round(input / config.tileZoom)
  if (config.tileZoom <= 1 || side >= Math.max(width, height)) return tiles
  const positions = (length: number): number[] => {
    if (length <= side) return [0]
    const count = Math.ceil((length - side) / (side * 0.75)) + 1
    return Array.from({ length: count }, (_, index) =>
      Math.round(((length - side) * index) / (count - 1)))
  }
  for (const y of positions(height)) {
    for (const x of positions(width)) {
      tiles.push({
        x,
        y,
        width: Math.min(side, width - x),
        height: Math.min(side, height - y),
        scale: config.tileZoom,
      })
    }
  }
  return tiles
}

function bilinearSample(
  image: RgbaImage,
  x: number,
  y: number,
  channel: number,
): number {
  const sx = clamp(x, 0, image.width - 1)
  const sy = clamp(y, 0, image.height - 1)
  const x0 = Math.floor(sx)
  const y0 = Math.floor(sy)
  const x1 = Math.min(image.width - 1, x0 + 1)
  const y1 = Math.min(image.height - 1, y0 + 1)
  const fx = sx - x0
  const fy = sy - y0
  const at = (px: number, py: number) => image.data[(py * image.width + px) * 4 + channel]
  const top = at(x0, y0) + (at(x1, y0) - at(x0, y0)) * fx
  const bottom = at(x0, y1) + (at(x1, y1) - at(x0, y1)) * fx
  return top + (bottom - top) * fy
}

/** Ingresso YuNet: NCHW, BGR, 0–255, regione allineata in alto a sinistra. */
export function buildYuNetInput(
  image: RgbaImage,
  tile: FaceDetectionTile,
  inputSize: number,
): Float32Array {
  const plane = inputSize * inputSize
  const tensor = new Float32Array(plane * 3)
  const usedWidth = Math.min(inputSize, Math.round(tile.width * tile.scale))
  const usedHeight = Math.min(inputSize, Math.round(tile.height * tile.scale))
  for (let y = 0; y < usedHeight; y += 1) {
    const sy = tile.y + (y + 0.5) / tile.scale - 0.5
    for (let x = 0; x < usedWidth; x += 1) {
      const sx = tile.x + (x + 0.5) / tile.scale - 0.5
      const index = y * inputSize + x
      tensor[index] = bilinearSample(image, sx, sy, 2)
      tensor[plane + index] = bilinearSample(image, sx, sy, 1)
      tensor[plane * 2 + index] = bilinearSample(image, sx, sy, 0)
    }
  }
  return tensor
}

export type YuNetOutputs = Record<string, { data: ArrayLike<number> }>

/** Decodifica di OpenCV `FaceDetectorYN` (YuNet 2023mar), coordinate d'ingresso. */
export function decodeYuNetDetections(
  outputs: YuNetOutputs,
  inputSize: number,
  scoreThreshold: number,
): FaceBox[] {
  const boxes: FaceBox[] = []
  for (const stride of YUNET_STRIDES) {
    const cls = outputs[`cls_${stride}`]?.data
    const obj = outputs[`obj_${stride}`]?.data
    const bbox = outputs[`bbox_${stride}`]?.data
    if (!cls || !obj || !bbox) throw new Error(`Uscita YuNet mancante per stride ${stride}`)
    const cols = Math.floor(inputSize / stride)
    const rows = Math.floor(inputSize / stride)
    for (let row = 0; row < rows; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const index = row * cols + col
        const score = Math.sqrt(clamp(cls[index], 0, 1) * clamp(obj[index], 0, 1))
        if (score < scoreThreshold) continue
        const cx = (col + bbox[index * 4]) * stride
        const cy = (row + bbox[index * 4 + 1]) * stride
        const width = Math.exp(bbox[index * 4 + 2]) * stride
        const height = Math.exp(bbox[index * 4 + 3]) * stride
        boxes.push({ x: cx - width / 2, y: cy - height / 2, width, height, score })
      }
    }
  }
  return boxes
}

export function tileBoxToImage(box: FaceBox, tile: FaceDetectionTile): FaceBox {
  return {
    x: tile.x + box.x / tile.scale,
    y: tile.y + box.y / tile.scale,
    width: box.width / tile.scale,
    height: box.height / tile.scale,
    score: box.score,
  }
}

function intersectionOverUnion(a: FaceBox, b: FaceBox): number {
  const left = Math.max(a.x, b.x)
  const top = Math.max(a.y, b.y)
  const right = Math.min(a.x + a.width, b.x + b.width)
  const bottom = Math.min(a.y + a.height, b.y + b.height)
  const intersection = Math.max(0, right - left) * Math.max(0, bottom - top)
  const union = a.width * a.height + b.width * b.height - intersection
  return union > 0 ? intersection / union : 0
}

function contains(outer: FaceBox, inner: FaceBox): boolean {
  return inner.x >= outer.x && inner.y >= outer.y &&
    inner.x + inner.width <= outer.x + outer.width &&
    inner.y + inner.height <= outer.y + outer.height
}

/**
 * Unisce i rilevamenti di tutti i tasselli: tiene i più sicuri, scarta i
 * troppo piccoli e quelli che toccano il bordo di un tassello ritagliati a
 * metà (li ritrova il tassello vicino o il passaggio intero).
 */
export function selectFaces(
  boxes: readonly FaceBox[],
  imageWidth: number,
  imageHeight: number,
  config: Pick<
    FaceDetailConfig,
    'nmsIouThreshold' | 'minimumFacePx' | 'maximumFacePx' | 'maximumFaces'
  > =
    DEFAULT_FACE_DETAIL_CONFIG,
): FaceBox[] {
  const candidates = boxes
    .map((box) => {
      const x = clamp(box.x, 0, imageWidth)
      const y = clamp(box.y, 0, imageHeight)
      return {
        ...box,
        x,
        y,
        width: clamp(box.x + box.width, 0, imageWidth) - x,
        height: clamp(box.y + box.height, 0, imageHeight) - y,
      }
    })
    .filter((box) => Math.min(box.width, box.height) >= config.minimumFacePx)
    .sort((a, b) => b.score - a.score)
  const kept: FaceBox[] = []
  for (const candidate of candidates) {
    if (kept.some((box) => intersectionOverUnion(box, candidate) > config.nmsIouThreshold)) continue
    // Un riquadro dentro l'altro è lo stesso volto visto a scale diverse.
    if (kept.some((box) => contains(box, candidate) || contains(candidate, box))) continue
    kept.push(candidate)
  }
  // Il limite di grandezza dopo la deduplicazione: un volto grande non deve
  // lasciar passare i suoi frammenti più piccoli.
  return kept
    .filter((box) => Math.max(box.width, box.height) <= config.maximumFacePx)
    .slice(0, config.maximumFaces)
}

/** Ritaglio quadrato centrato sul volto, con contesto, dentro l'immagine. */
export function planFaceCrop(
  face: FaceBox,
  imageWidth: number,
  imageHeight: number,
  contextScale: number,
): FaceCrop {
  const side = Math.round(clamp(
    Math.max(face.width, face.height) * contextScale,
    Math.min(32, imageWidth, imageHeight),
    Math.min(imageWidth, imageHeight),
  ))
  const centerX = face.x + face.width / 2
  const centerY = face.y + face.height / 2
  return {
    x: Math.round(clamp(centerX - side / 2, 0, imageWidth - side)),
    y: Math.round(clamp(centerY - side / 2, 0, imageHeight - side)),
    size: side,
  }
}

/**
 * Ricampionamento di una regione: bilineare se ingrandisce, media d'area se
 * rimpicciolisce (niente aliasing quando il ritaglio a 384 torna a 40 px).
 */
export function resampleRegion(
  image: RgbaImage,
  region: { x: number; y: number; width: number; height: number },
  outputWidth: number,
  outputHeight: number,
): RgbaImage {
  const data = new Uint8ClampedArray(outputWidth * outputHeight * 4)
  const scaleX = region.width / outputWidth
  const scaleY = region.height / outputHeight
  for (let y = 0; y < outputHeight; y += 1) {
    for (let x = 0; x < outputWidth; x += 1) {
      const target = (y * outputWidth + x) * 4
      if (scaleX <= 1 && scaleY <= 1) {
        const sx = region.x + (x + 0.5) * scaleX - 0.5
        const sy = region.y + (y + 0.5) * scaleY - 0.5
        for (let channel = 0; channel < 3; channel += 1) {
          data[target + channel] = bilinearSample(image, sx, sy, channel)
        }
      } else {
        const left = region.x + x * scaleX
        const top = region.y + y * scaleY
        const right = left + scaleX
        const bottom = top + scaleY
        const sums = [0, 0, 0]
        let weightSum = 0
        for (let py = Math.floor(top); py < Math.ceil(bottom); py += 1) {
          const wy = Math.min(bottom, py + 1) - Math.max(top, py)
          const cy = clamp(py, 0, image.height - 1)
          for (let px = Math.floor(left); px < Math.ceil(right); px += 1) {
            const weight = wy * (Math.min(right, px + 1) - Math.max(left, px))
            if (weight <= 0) continue
            const source = (cy * image.width + clamp(px, 0, image.width - 1)) * 4
            sums[0] += image.data[source] * weight
            sums[1] += image.data[source + 1] * weight
            sums[2] += image.data[source + 2] * weight
            weightSum += weight
          }
        }
        for (let channel = 0; channel < 3; channel += 1) {
          data[target + channel] = weightSum > 0 ? sums[channel] / weightSum : 0
        }
      }
      data[target + 3] = 255
    }
  }
  return { width: outputWidth, height: outputHeight, data }
}

/** Ingresso del VAE encoder: NCHW RGB in [-1, 1]. */
export function rgbaToVaeInput(image: RgbaImage): Float32Array {
  const plane = image.width * image.height
  const tensor = new Float32Array(plane * 3)
  for (let index = 0; index < plane; index += 1) {
    for (let channel = 0; channel < 3; channel += 1) {
      tensor[channel * plane + index] = image.data[index * 4 + channel] / 127.5 - 1
    }
  }
  return tensor
}

/** Uscita del VAE decoder (NCHW RGB in [-1, 1]) in RGBA. */
export function vaeOutputToRgba(
  source: ArrayLike<number>,
  width: number,
  height: number,
): RgbaImage {
  const plane = width * height
  const data = new Uint8ClampedArray(plane * 4)
  for (let index = 0; index < plane; index += 1) {
    for (let channel = 0; channel < 3; channel += 1) {
      data[index * 4 + channel] = Math.round(clamp(source[channel * plane + index] / 2 + 0.5, 0, 1) * 255)
    }
    data[index * 4 + 3] = 255
  }
  return { width, height, data }
}

/**
 * Maschera dell'ovale del viso alla misura del ritaglio: 1 dentro, discesa
 * smussata fino a 0 sul bordo sfumato. Il bordo quadrato del ritaglio non
 * entra mai nell'immagine.
 */
export function buildFaceMask(
  crop: FaceCrop,
  face: FaceBox,
  config: Pick<FaceDetailConfig, 'maskRadiusScale' | 'maskFeather'> = DEFAULT_FACE_DETAIL_CONFIG,
): Float32Array {
  const mask = new Float32Array(crop.size * crop.size)
  const centerX = face.x + face.width / 2 - crop.x
  const centerY = face.y + face.height / 2 - crop.y
  const radiusX = Math.max(1, face.width * config.maskRadiusScale)
  const radiusY = Math.max(1, face.height * config.maskRadiusScale)
  const inner = 1 - config.maskFeather
  for (let y = 0; y < crop.size; y += 1) {
    for (let x = 0; x < crop.size; x += 1) {
      const dx = (x + 0.5 - centerX) / radiusX
      const dy = (y + 0.5 - centerY) / radiusY
      const distance = Math.sqrt(dx * dx + dy * dy)
      const t = clamp((1 - distance) / Math.max(1e-6, 1 - inner), 0, 1)
      mask[y * crop.size + x] = t * t * (3 - 2 * t)
    }
  }
  return mask
}

/**
 * Riporta la media di colore del ritaglio rigenerato su quella
 * dell'originale: corregge lo spostamento del passaggio nel VAE, senza
 * toccare il contrasto dei dettagli.
 */
export function matchMeanColor(refined: RgbaImage, original: RgbaImage): RgbaImage {
  const count = refined.width * refined.height
  const shift = [0, 0, 0]
  for (let index = 0; index < count; index += 1) {
    for (let channel = 0; channel < 3; channel += 1) {
      shift[channel] += original.data[index * 4 + channel] - refined.data[index * 4 + channel]
    }
  }
  const data = new Uint8ClampedArray(refined.data)
  for (let channel = 0; channel < 3; channel += 1) shift[channel] /= Math.max(1, count)
  for (let index = 0; index < count; index += 1) {
    for (let channel = 0; channel < 3; channel += 1) {
      data[index * 4 + channel] = refined.data[index * 4 + channel] + shift[channel]
    }
  }
  return { width: refined.width, height: refined.height, data }
}

/** Fonde il ritaglio rigenerato (già alla misura del ritaglio) nell'immagine. */
export function compositeFace(
  image: RgbaImage,
  crop: FaceCrop,
  refined: RgbaImage,
  mask: Float32Array,
): RgbaImage {
  const data = new Uint8ClampedArray(image.data)
  for (let y = 0; y < crop.size; y += 1) {
    for (let x = 0; x < crop.size; x += 1) {
      const alpha = mask[y * crop.size + x]
      if (alpha <= 0) continue
      const target = ((crop.y + y) * image.width + crop.x + x) * 4
      const source = (y * crop.size + x) * 4
      for (let channel = 0; channel < 3; channel += 1) {
        data[target + channel] = data[target + channel] +
          (refined.data[source + channel] - data[target + channel]) * alpha
      }
    }
  }
  return { width: image.width, height: image.height, data }
}

/** Primo step dello schedule Euler da cui riparte l'img2img. */
export function img2imgStartIndex(totalSteps: number, strength: number): number {
  const effective = clamp(Math.round(totalSteps * clamp(strength, 0, 1)), 1, totalSteps)
  return totalSteps - effective
}
