import { type CSSProperties } from 'react'

import { type FlexProps } from '@/components/primitives'
import { usePersonalization } from '@/providers'
import {
  getMostReadableColor,
  isColorValid
} from '@/providers/PersonalizationProvider/utils/readableColor'
import { COLORS, isColorWithOpacity } from '@/system'

function resolveBgColor(
  value: unknown,
  derivedThemeColor: string,
  bgTempPalette: Record<number, string>
): string | undefined {
  if (typeof value === 'string') {
    if (value === 'primary' || value === 'custom-500') {
      return derivedThemeColor
    }

    if (value.startsWith('bg-')) {
      const shade = Number(value.replace('bg-', ''))

      if (shade in bgTempPalette) {
        return bgTempPalette[shade]
      }
    }

    return COLORS[value as keyof typeof COLORS] ?? value
  }

  if (isColorWithOpacity(value)) {
    return value.toString()
  }

  if (value && typeof value === 'object' && 'base' in value) {
    return resolveBgColor(value.base, derivedThemeColor, bgTempPalette)
  }

  return undefined
}

export function useButtonStyleProps({
  variant,
  style,
  props
}: {
  variant: 'primary' | 'secondary' | 'tertiary' | 'plain'
  style?: CSSProperties
  props: FlexProps & Record<string, unknown>
}) {
  const { derivedTheme, derivedThemeColor, bgTempPalette } =
    usePersonalization()

  const { bg: explicitBg, ...restProps } = props

  const resolvedBg = resolveBgColor(
    explicitBg,
    derivedThemeColor,
    bgTempPalette
  )

  const bgStyle = resolvedBg ? { backgroundColor: resolvedBg } : undefined

  let buttonStyle: CSSProperties = {
    ...bgStyle,
    ...style
  }

  if (variant === 'primary') {
    const bgToDetect =
      resolvedBg && isColorValid(resolvedBg) ? resolvedBg : derivedThemeColor

    const surfaceColor =
      derivedTheme === 'dark' ? bgTempPalette[900] : bgTempPalette[50]

    const invertedTextColor = getMostReadableColor(bgToDetect, {
      palette: bgTempPalette,
      fallbackBackground: derivedThemeColor,
      surfaceColor
    })

    buttonStyle = {
      // @ts-expect-error - CSS variable
      '--button-text-color': invertedTextColor,
      ...buttonStyle
    }
  }

  return { buttonStyle, restProps }
}
