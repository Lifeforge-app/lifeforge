import { type CSSProperties } from 'react'

import { type FlexProps } from '@/components/primitives'
import { usePersonalization } from '@/providers'
import {
  getMostReadableColor,
  isColorValid
} from '@/providers/PersonalizationProvider/utils/readableColor'
import {
  getColorConditionValue,
  resolveConcreteColor
} from '@/system'

const NON_DERIVABLE_TOKENS = new Set(['transparent', 'inherit'])

function deriveHoverColor(color: string): string | undefined {
  if (NON_DERIVABLE_TOKENS.has(color.trim())) {
    return undefined
  }

  return `color-mix(in srgb, ${color} 85%, black)`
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

  const colorContext = { derivedTheme, derivedThemeColor, bgTempPalette }

  const baseValue = getColorConditionValue(explicitBg, 'base')
  const hoverValue = getColorConditionValue(explicitBg, 'hover')
  const darkValue = getColorConditionValue(explicitBg, 'dark')
  const darkHoverValue = getColorConditionValue(explicitBg, 'darkHover')

  const resolvedBg = resolveConcreteColor(baseValue, colorContext)

  const resolvedHoverBg =
    hoverValue !== undefined
      ? resolveConcreteColor(hoverValue, colorContext)
      : resolvedBg !== undefined
        ? deriveHoverColor(resolvedBg)
        : undefined

  const resolvedDarkBg =
    darkValue !== undefined
      ? resolveConcreteColor(darkValue, colorContext)
      : undefined

  const resolvedDarkHoverBg =
    darkHoverValue !== undefined
      ? resolveConcreteColor(darkHoverValue, colorContext)
      : resolvedDarkBg !== undefined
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
