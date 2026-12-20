import { converter, parse } from 'culori'

const FALLBACK_LIGHT_TEXT = '#ffffff'
const FALLBACK_DARK_TEXT = '#000000'
const MIN_CONTRAST_RATIO = 4.5

const toRgb = converter('rgb')

type Rgb = {
  r: number
  g: number
  b: number
}

export interface ReadableColorOptions {
  palette: Record<number, string>
  fallbackBackground?: string
  surfaceColor?: string
}

function parseColor(color: string): { rgb: Rgb; alpha: number } | null {
  const trimmed = color.trim()

  const colorMixMatch = trimmed.match(
    /^color-mix\(\s*in srgb,\s*(.+?)\s+(\d+(?:\.\d+)?)%\s*,\s*transparent\s*\)$/i
  )

  if (colorMixMatch) {
    const base = parseColor(colorMixMatch[1]!)

    if (!base) return null

    return {
      rgb: base.rgb,
      alpha: base.alpha * (Number(colorMixMatch[2]) / 100)
    }
  }

  const parsed = parse(trimmed)

  if (!parsed) return null

  const rgb = toRgb(parsed)

  return {
    rgb: { r: rgb.r * 255, g: rgb.g * 255, b: rgb.b * 255 },
    alpha: rgb.alpha ?? 1
  }
}

export function isColorValid(color: string): boolean {
  return parseColor(color) !== null
}

function compositeOverSurface(color: string, surfaceColor: string): Rgb | null {
  const parsed = parseColor(color)

  if (!parsed) return null

  const surface = parseColor(surfaceColor)?.rgb ?? { r: 255, g: 255, b: 255 }

  if (parsed.alpha >= 1) return parsed.rgb

  return {
    r: Math.round(parsed.rgb.r * parsed.alpha + surface.r * (1 - parsed.alpha)),
    g: Math.round(parsed.rgb.g * parsed.alpha + surface.g * (1 - parsed.alpha)),
    b: Math.round(parsed.rgb.b * parsed.alpha + surface.b * (1 - parsed.alpha))
  }
}

function toLinearChannel(channel: number): number {
  const normalized = channel / 255

  return normalized <= 0.04045
    ? normalized / 12.92
    : ((normalized + 0.055) / 1.055) ** 2.4
}

function getRelativeLuminance(rgb: Rgb): number {
  const r = toLinearChannel(rgb.r)
  const g = toLinearChannel(rgb.g)
  const b = toLinearChannel(rgb.b)

  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function getContrastRatioBetweenRgb(foreground: Rgb, background: Rgb): number {
  const foregroundLuminance = getRelativeLuminance(foreground)
  const backgroundLuminance = getRelativeLuminance(background)

  const lighter = Math.max(foregroundLuminance, backgroundLuminance)
  const darker = Math.min(foregroundLuminance, backgroundLuminance)

  return (lighter + 0.05) / (darker + 0.05)
}

export function getContrastRatio(
  foreground: string,
  background: string,
  surfaceColor = '#ffffff'
): number {
  const normalizedBackground = compositeOverSurface(background, surfaceColor)
  const foregroundRgb = parseColor(foreground)?.rgb

  if (!normalizedBackground || !foregroundRgb) return 0

  return getContrastRatioBetweenRgb(foregroundRgb, normalizedBackground)
}

function resolvePaletteColor(
  palette: Record<number, string>,
  shade: number
): string {
  const rgb = parseColor(palette[shade])!.rgb

  return `#${[rgb.r, rgb.g, rgb.b]
    .map(channel => Math.round(channel).toString(16).padStart(2, '0'))
    .join('')}`
}

function pickBestCandidate(
  candidates: string[],
  backgrounds: Rgb[]
): { color: string; score: number } {
  let bestColor = candidates[0]!
  let bestScore = -1

  candidates.forEach(candidate => {
    const candidateRgb = parseColor(candidate)?.rgb

    if (!candidateRgb) return

    const score = Math.min(
      ...backgrounds.map(background =>
        getContrastRatioBetweenRgb(candidateRgb, background)
      )
    )

    if (score > bestScore) {
      bestColor = candidate
      bestScore = score
    }
  })

  return { color: bestColor, score: bestScore }
}

export function getMostReadableColor(
  background: string,
  options: ReadableColorOptions
): string {
  const surfaceColor = options.surfaceColor ?? '#ffffff'
  const backgrounds = [compositeOverSurface(background, surfaceColor)].filter(
    (bg): bg is Rgb => bg !== null
  )

  if (backgrounds.length === 0 && options.fallbackBackground) {
    const fallback = compositeOverSurface(
      options.fallbackBackground,
      surfaceColor
    )

    if (fallback) backgrounds.push(fallback)
  }

  if (backgrounds.length === 0) {
    backgrounds.push({ r: 255, g: 255, b: 255 })
  }

  const lightText = resolvePaletteColor(options.palette, 100)
  const darkText = resolvePaletteColor(options.palette, 800)

  const paletteChoice = pickBestCandidate([lightText, darkText], backgrounds)

  if (paletteChoice.score >= MIN_CONTRAST_RATIO) {
    return paletteChoice.color
  }

  return pickBestCandidate(
    [FALLBACK_LIGHT_TEXT, FALLBACK_DARK_TEXT],
    backgrounds
  ).color
}
