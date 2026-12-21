import { isColorWithOpacity } from './color-with-opacity'
import { COLORS } from './constants/colors'
import type { ThemeConditionPropName } from './constants/theme-conditions'

/**
 * Personalization values needed to resolve a color prop into a concrete CSS color.
 */
export interface ConcreteColorContext {
  /** The active color theme. */
  derivedTheme: 'light' | 'dark'
  /** The resolved primary/accent color of the active theme. */
  derivedThemeColor: string
  /** The neutral background palette for the active background style. */
  bgTempPalette: Record<number, string>
}

/**
 * Extracts a single theme condition value from a color prop.
 *
 * For plain color values, only `base` returns the value; other conditions return
 * `undefined`. For condition objects, returns the requested condition value.
 *
 * @param value - A color value or theme-condition map.
 * @param condition - The condition to extract.
 * @returns The value for that condition, or `undefined` when not defined.
 */
export function getColorConditionValue(
  value: unknown,
  condition: ThemeConditionPropName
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

/**
 * Resolves a color prop into a concrete CSS color string.
 *
 * Handles theme tokens (`primary`, `custom-*`, `bg-*`, and Tailwind palette
 * tokens), `ColorWithOpacity` values, and theme-condition objects (using the
 * active light/dark theme). Returns `undefined` when the value cannot be
 * resolved.
 *
 * @param value - A color token, `ColorWithOpacity`, or theme-condition map.
 * @param context - Personalization values used to resolve theme tokens.
 * @returns A concrete CSS color string, or `undefined` if unresolvable.
 */
export function resolveConcreteColor(
  value: unknown,
  context: ConcreteColorContext
): string | undefined {
  const { derivedTheme, derivedThemeColor, bgTempPalette } = context

  if (value === undefined || value === null) {
    return undefined
  }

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
    const resolved = resolveConcreteColor(value.token, context)

    return resolved
      ? `color-mix(in srgb, ${resolved} ${value.opacity}, transparent)`
      : value.toString()
  }

  if (value && typeof value === 'object' && 'base' in value) {
    const conditionValue =
      derivedTheme === 'dark'
        ? ((value as { dark?: unknown }).dark ??
          (value as { base?: unknown }).base)
        : (value as { base?: unknown }).base

    return resolveConcreteColor(conditionValue, context)
  }

  return undefined
}
