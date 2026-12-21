import { type CSSProperties } from 'react'

import { type FlexProps } from '@/components/primitives'
import { usePersonalization } from '@/providers'
import {
  getMostReadableColor,
  isColorValid
} from '@/providers/PersonalizationProvider/utils/readableColor'
import { COLORS, isColorWithOpacity } from '@/system'

const NON_DERIVABLE_TOKENS = new Set(['transparent', 'inherit'])

function deriveHoverColor(color: string): string | undefined {
  if (NON_DERIVABLE_TOKENS.has(color.trim())) {
    return undefined
  }

  return `color-mix(in srgb, ${color} 85%, black)`
}

function getConditionValue(
  value: unknown,
  condition: 'base' | 'hover' | 'dark' | 'darkHover'
): unknown {
  if (value && typeof value === 'object' && 'base' in value) {
    if (condition === 'base') {
      return value.base
    }

    return condition in value
      ? (value as Record<string, unknown>)[condition]
      : undefined
  }

  return condition === 'base' ? value : undefined
}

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

  const baseValue = getConditionValue(explicitBg, 'base')
  const hoverValue = getConditionValue(explicitBg, 'hover')
  const darkValue = getConditionValue(explicitBg, 'dark')
  const darkHoverValue = getConditionValue(explicitBg, 'darkHover')

  const resolvedBg = resolveBgColor(baseValue, derivedThemeColor, bgTempPalette)

  const resolvedHoverBg =
    hoverValue !== undefined
      ? resolveBgColor(hoverValue, derivedThemeColor, bgTempPalette)
      : resolvedBg !== undefined && resolvedBg !== null
        ? deriveHoverColor(resolvedBg)
        : undefined

  const resolvedDarkBg =
    darkValue !== undefined
      ? resolveBgColor(darkValue, derivedThemeColor, bgTempPalette)
      : undefined

  const resolvedDarkHoverBg =
    darkHoverValue !== undefined
      ? resolveBgColor(darkHoverValue, derivedThemeColor, bgTempPalette)
      : resolvedDarkBg !== undefined && resolvedDarkBg !== null
        ? deriveHoverColor(resolvedDarkBg)
        : undefined

  const bgVars: Record<string, string> = {}

  if (resolvedBg) {
    bgVars['--button-bg'] = resolvedBg
    bgVars['--button-hover-bg'] = resolvedHoverBg ?? resolvedBg

    if (resolvedDarkBg) {
      bgVars['--button-bg-dark'] = resolvedDarkBg
      bgVars['--button-hover-bg-dark'] = resolvedDarkHoverBg ?? resolvedDarkBg
    } else if (resolvedDarkHoverBg) {
      bgVars['--button-hover-bg-dark'] = resolvedDarkHoverBg
    }
  }

  const bgStyle = resolvedBg ? (bgVars as unknown as CSSProperties) : undefined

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

  return { buttonStyle, hasCustomBg: Boolean(resolvedBg), restProps }
}
