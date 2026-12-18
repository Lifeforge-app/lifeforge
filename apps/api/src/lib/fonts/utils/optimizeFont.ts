import { convert } from 'fontverter'
import path from 'node:path'
import subsetFont from 'subset-font'

const PRINTABLE_ASCII = Array.from({ length: 95 }, (_, index) =>
  String.fromCharCode(32 + index)
).join('')

const CHINESE_PREVIEW_TEXT =
  '人人生而自由，在尊严和权利上一律平等。他们赋有理性和良心，并应以兄弟关系的精神相对待。'

const PREVIEW_SUBSET_TEXT = `${PRINTABLE_ASCII}${CHINESE_PREVIEW_TEXT}`

export interface OptimizedFont {
  fullBuffer: Buffer
  fullOriginalName: string
  fullMimeType: string
  fullConverted: boolean
  previewBuffer: Buffer | null
}

export function isWoff2Font(buffer: Buffer): boolean {
  return buffer.subarray(0, 4).toString('ascii') === 'wOF2'
}

export function toWoff2FileName(filename: string, suffix = ''): string {
  const extension = path.extname(filename)

  const baseName = extension ? filename.slice(0, -extension.length) : filename

  return `${baseName}${suffix}.woff2`
}

export async function optimizeFontFile(
  buffer: Buffer,
  originalName: string,
  mimeType: string
): Promise<OptimizedFont> {
  let fullBuffer = buffer
  let fullOriginalName = originalName
  let fullMimeType = mimeType
  let fullConverted = false

  if (isWoff2Font(buffer)) {
    fullMimeType = 'font/woff2'
  } else {
    try {
      fullBuffer = await convert(buffer, 'woff2')
      fullOriginalName = toWoff2FileName(originalName)
      fullMimeType = 'font/woff2'
      fullConverted = true
    } catch (error) {
      console.warn(
        `Failed to convert font to WOFF2, keeping original file: ${
          error instanceof Error ? error.message : String(error)
        }`
      )
    }
  }

  let previewBuffer: Buffer | null = null

  try {
    const subset = await subsetFont(buffer, PREVIEW_SUBSET_TEXT, {
      targetFormat: 'woff2',
      noHinting: true
    })

    if (subset.length > 0) {
      previewBuffer = subset
    }
  } catch (error) {
    console.warn(
      `Failed to create preview font subset: ${
        error instanceof Error ? error.message : String(error)
      }`
    )
  }

  return {
    fullBuffer,
    fullOriginalName,
    fullMimeType,
    fullConverted,
    previewBuffer
  }
}
