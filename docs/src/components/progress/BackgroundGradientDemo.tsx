import { useState } from 'react'
import { Alert, Box, Flex, Listbox, ListboxOption, Text } from '@lifeforge/ui'

const SHADES = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const

const BG_LIGHTNESS: Record<(typeof SHADES)[number], number> = {
  50: 0.985,
  100: 0.96,
  200: 0.922,
  300: 0.865,
  400: 0.711,
  500: 0.542,
  600: 0.435,
  700: 0.364,
  800: 0.263,
  900: 0.212,
  950: 0.145
}

const BG_CHROMA_WEIGHTS: Record<(typeof SHADES)[number], number> = {
  50: 0.08,
  100: 0.12,
  200: 0.2,
  300: 0.38,
  400: 0.6,
  500: 1.0,
  600: 0.85,
  700: 0.75,
  800: 0.6,
  900: 0.4,
  950: 0.2
}

const MAX_BG_CHROMA = 0.034

const PRESETS = [
  { hex: '#f43f5e', name: 'Rose' },
  { hex: '#f59e0b', name: 'Amber' },
  { hex: '#10b981', name: 'Emerald' },
  { hex: '#0ea5e9', name: 'Sky' },
  { hex: '#8b5cf6', name: 'Violet' },
  { hex: '#64748b', name: 'Slate' }
]

function hexToRgb(hex: string): [number, number, number] {
  const normalized = hex.replace('#', '')

  return [
    parseInt(normalized.slice(0, 2), 16),
    parseInt(normalized.slice(2, 4), 16),
    parseInt(normalized.slice(4, 6), 16)
  ]
}

function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (value: number) =>
    Math.round(Math.min(255, Math.max(0, value)))
      .toString(16)
      .padStart(2, '0')

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

function rgbToHsl(
  r: number,
  g: number,
  b: number
): [number, number, number] {
  const rn = r / 255
  const gn = g / 255
  const bn = b / 255
  const max = Math.max(rn, gn, bn)
  const min = Math.min(rn, gn, bn)
  const l = (max + min) / 2
  const delta = max - min

  if (delta === 0) {
    return [0, 0, l]
  }

  const s = delta / (1 - Math.abs(2 * l - 1))
  let h = 0

  if (max === rn) {
    h = ((gn - bn) / delta) % 6
  } else if (max === gn) {
    h = (bn - rn) / delta + 2
  } else {
    h = (rn - gn) / delta + 4
  }

  h *= 60
  if (h < 0) h += 360

  return [h, s, l]
}

function hslToRgb(
  h: number,
  s: number,
  l: number
): [number, number, number] {
  const c = (1 - Math.abs(2 * l - 1)) * s
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1))
  const m = l - c / 2

  let r = 0
  let g = 0
  let b = 0

  if (h < 60) [r, g, b] = [c, x, 0]
  else if (h < 120) [r, g, b] = [x, c, 0]
  else if (h < 180) [r, g, b] = [0, c, x]
  else if (h < 240) [r, g, b] = [0, x, c]
  else if (h < 300) [r, g, b] = [x, 0, c]
  else [r, g, b] = [c, 0, x]

  return [(r + m) * 255, (g + m) * 255, (b + m) * 255]
}

function hexToOklch(hex: string): { c: number; h: number } {
  const [r, g, b] = hexToRgb(hex).map(value => {
    const channel = value / 255

    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]

  const l = 0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b
  const m = 0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b
  const s = 0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b

  const l_ = Math.cbrt(l)
  const m_ = Math.cbrt(m)
  const s_ = Math.cbrt(s)

  const a = 1.9779984951 * l_ - 2.428592205 * m_ + 0.4505937099 * s_
  const b_ = 0.0259040371 * l_ + 0.7827717662 * m_ - 0.808675766 * s_

  const c = Math.hypot(a, b_)
  let h = (Math.atan2(b_, a) * 180) / Math.PI

  if (h < 0) h += 360

  return { c, h }
}

function interpolateHex(
  start: string,
  end: string,
  number: number,
  lower: number,
  upper: number
): string {
  const startRgb = hexToRgb(start)
  const endRgb = hexToRgb(end)
  const midpoint = upper - lower

  return rgbToHex(
    ...startRgb.map((channel, index) => {
      const average = (endRgb[index]! - channel) / midpoint

      return Math.round(average * (number - lower) + channel)
    }) as [number, number, number]
  )
}

function getBeforePalette(hex: string): string[] {
  const [r, g, b] = hexToRgb(hex)
  const [h, s] = rgbToHsl(r, g, b)
  const midColor = rgbToHex(...hslToRgb(h, s, 0.7))

  const colors: string[] = []

  for (let i = 0; i < 6; i++) {
    colors.push(interpolateHex('#ffffff', midColor, i, 0, 6.5))
  }

  for (let i = 7; i < 13; i++) {
    colors.push(interpolateHex(midColor, '#000000', i, 6.5, 13))
  }

  colors.push('#000000')

  return colors.slice(1, -1)
}

function getAfterPalette(hex: string): string[] {
  const { c, h } = hexToOklch(hex)
  const peakChroma = Math.min(c, MAX_BG_CHROMA)

  return SHADES.map(shade => {
    const lightness = BG_LIGHTNESS[shade]
    const chroma = peakChroma * BG_CHROMA_WEIGHTS[shade]

    return `oklch(${(lightness * 100).toFixed(2)}% ${chroma.toFixed(4)} ${h.toFixed(2)})`
  })
}

function PaletteRow({
  colors,
  label
}: {
  colors: string[]
  label: string
}) {
  return (
    <Flex direction="column" gap="sm" width="100%">
      <Text size="sm" weight="medium">
        {label}
      </Text>
      <Flex gap="xs" width="100%" wrap="wrap">
        {colors.map((color, index) => (
          <Flex
            key={SHADES[index]}
            align="center"
            direction="column"
            gap="xs"
            minWidth="0"
            style={{ flex: '1 1 1.75rem' }}
          >
            <Box
              r="sm"
              height="2.5rem"
              width="100%"
              style={{ backgroundColor: color }}
            />
            <Text color="muted" size="xs">
              {SHADES[index]}
            </Text>
          </Flex>
        ))}
      </Flex>
    </Flex>
  )
}

export default function BackgroundGradientDemo() {
  const [selectedHex, setSelectedHex] = useState(PRESETS[0]!.hex)

  const selected = PRESETS.find(preset => preset.hex === selectedHex)!
  const before = getBeforePalette(selected.hex)
  const after = getAfterPalette(selected.hex)

  return (
    <Flex direction="column" gap="lg" width="100%">
      <Alert type="note">
        This demo is interactive. Select a color to compare the before and after
        palettes.
      </Alert>
      <Listbox
        renderContent={() => (
          <Flex align="center" gap="sm" minWidth="0">
            <Box
              flexShrink="0"
              r="full"
              height="0.875em"
              width="0.875em"
              style={{ backgroundColor: selected.hex }}
            />
            <Text truncate>{selected.name}</Text>
          </Flex>
        )}
        value={selectedHex}
        width="100%"
        onChange={setSelectedHex}
      >
        {PRESETS.map(preset => (
          <ListboxOption
            key={preset.hex}
            color={preset.hex}
            label={preset.name}
            value={preset.hex}
          />
        ))}
      </Listbox>
      <Flex direction="column" gap="lg">
        <PaletteRow colors={before} label="Before" />
        <PaletteRow colors={after} label="After" />
      </Flex>
    </Flex>
  )
}
