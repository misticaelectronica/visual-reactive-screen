import { app } from 'electron'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { BrainConfigFileName } from '@shared/types'

const ALLOWED_BRAIN_CONFIG_FILES = new Set<BrainConfigFileName>([
  'brainPhrases.txt',
  'brainRendering.json',
])

export function brainConfigDirectory(): string {
  return app.isPackaged
    ? path.join(process.resourcesPath, 'config')
    : path.join(app.getAppPath(), 'config')
}

function baseStoryFilePath(): string {
  return path.join(brainConfigDirectory(), 'brainPhrasesBaseStory.txt')
}

function brainPhrasesFilePath(): string {
  return path.join(brainConfigDirectory(), 'brainPhrases.txt')
}

export async function readBrainConfigFile(
  fileName: BrainConfigFileName,
): Promise<string> {
  if (!ALLOWED_BRAIN_CONFIG_FILES.has(fileName)) {
    throw new Error(`File di configurazione Brain non consentito: ${fileName}`)
  }
  const configDirectory = brainConfigDirectory()
  const filePath = path.join(configDirectory, fileName)
  if (path.dirname(filePath) !== configDirectory) {
    throw new Error(`Percorso di configurazione Brain non valido: ${fileName}`)
  }
  try {
    return await readFile(filePath, 'utf8')
  } catch (error) {
    throw new Error(
      `Impossibile leggere ${filePath}: ${
        error instanceof Error ? error.message : String(error)
      }`,
      { cause: error },
    )
  }
}

/**
 * Nodi animati di STORY CONSTELLATION (disp. Capo Supremo 2026-11-11): gli
 * SVG in `config/animated-svg/`. Solo nomi di file `.svg` in quella cartella,
 * mai percorsi.
 */
function animatedSvgDirectory(): string {
  return path.join(brainConfigDirectory(), 'animated-svg')
}

export async function listAnimatedSvgs(): Promise<string[]> {
  try {
    const entries = await readdir(animatedSvgDirectory(), { withFileTypes: true })
    return entries
      .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.svg'))
      .map((entry) => entry.name)
      .sort()
  } catch {
    return []
  }
}

export async function readAnimatedSvg(fileName: string): Promise<string> {
  const directory = animatedSvgDirectory()
  const filePath = path.join(directory, String(fileName))
  if (path.dirname(filePath) !== directory || !filePath.toLowerCase().endsWith('.svg')) {
    throw new Error(`SVG animato non valido: ${fileName}`)
  }
  return readFile(filePath, 'utf8')
}

/**
 * VARCO DOMINA (PIANO-067, brief §11): fotografie reali in
 * `config/domina-images/`, sorgente esclusiva della dimensione. Solo nomi di
 * file immagine in quella cartella, mai percorsi; i file non vengono mai
 * scritti né modificati.
 */
const DOMINA_IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp', '.avif']

function dominaImageDirectory(): string {
  return path.join(brainConfigDirectory(), 'domina-images')
}

function isDominaImageName(fileName: string): boolean {
  const lower = fileName.toLowerCase()
  return !lower.startsWith('.') && DOMINA_IMAGE_EXTENSIONS.some((extension) => lower.endsWith(extension))
}

export async function listDominaImages(): Promise<string[]> {
  try {
    const entries = await readdir(dominaImageDirectory(), { withFileTypes: true })
    return entries
      .filter((entry) => entry.isFile() && isDominaImageName(entry.name))
      .map((entry) => entry.name)
      .sort()
  } catch {
    return []
  }
}

export async function readDominaImage(fileName: string): Promise<Uint8Array> {
  const directory = dominaImageDirectory()
  const filePath = path.join(directory, String(fileName))
  if (path.dirname(filePath) !== directory || !isDominaImageName(path.basename(filePath))) {
    throw new Error(`Fotografia DOMINA non valida: ${fileName}`)
  }
  const buffer = await readFile(filePath)
  return new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength)
}

/**
 * `config/brainPhrasesBaseStory.txt` è il set curato a mano, eterno, mai
 * scritto da noi. `config/brainPhrases.txt` è invece il file che Brain
 * legge davvero — durante una sessione online il suo contenuto è quello
 * raccolto dal pubblico; a sessione chiusa (compreso l'avvio dell'app,
 * quando nessuna sessione può essere aperta) torna al set curato.
 */
export async function resetBrainPhrasesToBase(): Promise<void> {
  const base = await readFile(baseStoryFilePath(), 'utf8')
  await writeFile(brainPhrasesFilePath(), base, 'utf8')
}

/** Come `resetBrainPhrasesToBase`, ma non fa crashare l'avvio se il file base manca ancora. */
export async function resetBrainPhrasesToBaseIfPossible(): Promise<void> {
  try {
    await resetBrainPhrasesToBase()
  } catch (error) {
    console.warn(
      `[brainConfigFiles] impossibile ripristinare brainPhrases.txt da brainPhrasesBaseStory.txt: ${
        error instanceof Error ? error.message : String(error)
      }`,
    )
  }
}

/**
 * BrainPhrasesBaseStory di Sessione (disp. Capo Supremo 2026-09-18): il
 * renderer possiede il cursore della sequenza (`phraseCursor`) e decide
 * dove inserire un input appena arrivato (`insertPhraseAtCursor` in
 * `brainPhrases.ts`); main si limita a scrivere il contenuto già composto,
 * senza conoscere la posizione.
 */
export async function writeBrainPhrasesFile(content: string): Promise<void> {
  await writeFile(brainPhrasesFilePath(), content, 'utf8')
}
