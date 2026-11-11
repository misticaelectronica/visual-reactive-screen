import { describe, expect, it } from 'vitest'
import {
  buildFaceMask,
  buildYuNetInput,
  compositeFace,
  decodeYuNetDetections,
  DEFAULT_FACE_DETAIL_CONFIG,
  img2imgStartIndex,
  matchMeanColor,
  planFaceCrop,
  planFaceDetectionTiles,
  resampleRegion,
  selectFaces,
  tileBoxToImage,
  type RgbaImage,
} from './sd15FaceDetail'

function solid(width: number, height: number, rgb: [number, number, number]): RgbaImage {
  const data = new Uint8ClampedArray(width * height * 4)
  for (let index = 0; index < width * height; index += 1) {
    data.set([...rgb, 255], index * 4)
  }
  return { width, height, data }
}

describe('sd15FaceDetail', () => {
  it('copre 640×360 con un passaggio intero e tasselli ingranditi sovrapposti', () => {
    const tiles = planFaceDetectionTiles(640, 360)
    expect(tiles[0]).toEqual({ x: 0, y: 0, width: 640, height: 360, scale: 1 })
    const zoomed = tiles.slice(1)
    expect(zoomed).toHaveLength(6)
    expect(new Set(zoomed.map((tile) => tile.x))).toEqual(new Set([0, 160, 320]))
    expect(new Set(zoomed.map((tile) => tile.y))).toEqual(new Set([0, 40]))
    for (const tile of zoomed) {
      expect(tile.scale).toBe(2)
      expect(tile.x + tile.width).toBeLessThanOrEqual(640)
      expect(tile.y + tile.height).toBeLessThanOrEqual(360)
    }
  })

  it('prepara l’ingresso YuNet in BGR e lascia nero il riempimento', () => {
    const image = solid(4, 2, [10, 20, 30])
    const input = buildYuNetInput(image, { x: 0, y: 0, width: 4, height: 2, scale: 1 }, 8)
    expect(input[0]).toBe(30)
    expect(input[64]).toBe(20)
    expect(input[128]).toBe(10)
    expect(input[8 * 5]).toBe(0)
  })

  it('decodifica le uscite YuNet come FaceDetectorYN', () => {
    const outputs: Record<string, { data: Float32Array }> = {}
    for (const stride of [8, 16, 32]) {
      const cells = (64 / stride) ** 2
      outputs[`cls_${stride}`] = { data: new Float32Array(cells) }
      outputs[`obj_${stride}`] = { data: new Float32Array(cells) }
      outputs[`bbox_${stride}`] = { data: new Float32Array(cells * 4) }
    }
    // Stride 16, riga 1, colonna 2: centro (2,5·16, 1,5·16), lato e^0·16.
    const index = 1 * 4 + 2
    outputs.cls_16.data[index] = 0.9
    outputs.obj_16.data[index] = 0.9
    outputs.bbox_16.data.set([0.5, 0.5, 0, 0], index * 4)
    const boxes = decodeYuNetDetections(outputs, 64, 0.5)
    expect(boxes).toHaveLength(1)
    expect(boxes[0].x).toBeCloseTo(32)
    expect(boxes[0].y).toBeCloseTo(16)
    expect(boxes[0].width).toBeCloseTo(16)
    expect(boxes[0].score).toBeCloseTo(0.9)
    expect(tileBoxToImage(boxes[0], { x: 100, y: 50, width: 32, height: 32, scale: 2 }))
      .toMatchObject({ x: 116, y: 58, width: 8, height: 8 })
  })

  it('tiene un volto per posizione, il più sicuro, e scarta i minuscoli', () => {
    const faces = selectFaces([
      { x: 10, y: 10, width: 40, height: 40, score: 0.85 },
      { x: 12, y: 11, width: 40, height: 40, score: 0.95 },
      { x: 20, y: 20, width: 10, height: 12, score: 0.8 },
      { x: 200, y: 50, width: 6, height: 6, score: 0.99 },
      { x: 300, y: 100, width: 30, height: 30, score: 0.9 },
    ], 640, 360)
    expect(faces.map((face) => face.score)).toEqual([0.95, 0.9])
  })

  it('salta i volti già grandi senza lasciar passare i loro frammenti', () => {
    const faces = selectFaces([
      { x: 100, y: 50, width: 150, height: 180, score: 0.95 },
      { x: 150, y: 100, width: 40, height: 40, score: 0.85 },
      { x: 400, y: 100, width: 40, height: 50, score: 0.9 },
    ], 640, 360)
    expect(faces.map((face) => face.x)).toEqual([400])
  })

  it('rispetta il numero massimo di volti', () => {
    const boxes = Array.from({ length: 5 }, (_, index) => ({
      x: index * 100, y: 10, width: 30, height: 30, score: 0.9,
    }))
    expect(selectFaces(boxes, 640, 360)).toHaveLength(DEFAULT_FACE_DETAIL_CONFIG.maximumFaces)
  })

  it('centra il ritaglio sul volto e lo tiene dentro l’immagine', () => {
    expect(planFaceCrop({ x: 300, y: 150, width: 40, height: 50, score: 1 }, 640, 360, 2.6))
      .toEqual({ x: 255, y: 110, size: 130 })
    const edge = planFaceCrop({ x: 0, y: 330, width: 20, height: 30, score: 1 }, 640, 360, 2.6)
    expect(edge.x).toBe(0)
    expect(edge.y + edge.size).toBe(360)
    expect(planFaceCrop({ x: 100, y: 0, width: 300, height: 300, score: 1 }, 640, 360, 2.6).size)
      .toBe(360)
  })

  it('la maschera è piena al centro del volto e nulla sul bordo del ritaglio', () => {
    const crop = { x: 0, y: 0, size: 100 }
    const mask = buildFaceMask(crop, { x: 35, y: 30, width: 30, height: 40, score: 1 })
    expect(mask[50 * 100 + 50]).toBe(1)
    for (let index = 0; index < 100; index += 1) {
      expect(mask[index]).toBe(0)
      expect(mask[99 * 100 + index]).toBe(0)
      expect(mask[index * 100]).toBe(0)
      expect(mask[index * 100 + 99]).toBe(0)
    }
  })

  it('fonde soltanto dove la maschera lo chiede', () => {
    const image = solid(4, 4, [0, 0, 0])
    const refined = solid(2, 2, [200, 100, 50])
    const mask = new Float32Array([1, 0.5, 0, 0])
    const result = compositeFace(image, { x: 1, y: 1, size: 2 }, refined, mask)
    expect(Array.from(result.data.slice((1 * 4 + 1) * 4, (1 * 4 + 1) * 4 + 3))).toEqual([200, 100, 50])
    expect(Array.from(result.data.slice((1 * 4 + 2) * 4, (1 * 4 + 2) * 4 + 3))).toEqual([100, 50, 25])
    expect(result.data[(2 * 4 + 1) * 4]).toBe(0)
    expect(image.data[(1 * 4 + 1) * 4]).toBe(0)
  })

  it('riallinea la media di colore senza cambiare il contrasto', () => {
    const original = solid(2, 1, [100, 100, 100])
    const refined: RgbaImage = {
      width: 2,
      height: 1,
      data: new Uint8ClampedArray([110, 120, 90, 255, 130, 140, 110, 255]),
    }
    const matched = matchMeanColor(refined, original)
    expect(Array.from(matched.data)).toEqual([90, 90, 90, 255, 110, 110, 110, 255])
  })

  it('ricampiona per media d’area quando rimpicciolisce', () => {
    const image: RgbaImage = {
      width: 2,
      height: 1,
      data: new Uint8ClampedArray([0, 0, 0, 255, 200, 100, 50, 255]),
    }
    const half = resampleRegion(image, { x: 0, y: 0, width: 2, height: 1 }, 1, 1)
    expect(Array.from(half.data)).toEqual([100, 50, 25, 255])
  })

  it('l’img2img riparte dall’ultima quota di rumore', () => {
    expect(img2imgStartIndex(16, 0.4)).toBe(10)
    expect(img2imgStartIndex(16, 0)).toBe(15)
    expect(img2imgStartIndex(16, 1)).toBe(0)
  })
})
