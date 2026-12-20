import { describe, expect, it } from 'vitest'

import { BG_THEME } from '../constants/bg_theme'
import THEME_COLOR_HEX from '../constants/theme_color_hex'
import {
  getContrastRatio,
  getMostReadableColor,
  isColorValid
} from './readableColor'

const MIN_CONTRAST_RATIO = 4.5
const defaultOptions = { palette: BG_THEME.zinc }

describe('readableColor', () => {
  describe('theme colors', () => {
    it.each(Object.entries(THEME_COLOR_HEX))(
      'returns readable text for %s',
      (_, color) => {
        const textColor = getMostReadableColor(color, defaultOptions)

        expect(getContrastRatio(textColor, color)).toBeGreaterThanOrEqual(
          MIN_CONTRAST_RATIO
        )
      }
    )

    it.each(['blue', 'lightBlue', 'red', 'pink', 'teal'] as const)(
      'fixes the previous low-contrast case for %s',
      name => {
        const color = THEME_COLOR_HEX[name]
        const textColor = getMostReadableColor(color, defaultOptions)

        expect(getContrastRatio(textColor, color)).toBeGreaterThanOrEqual(
          MIN_CONTRAST_RATIO
        )
      }
    )

    it('keeps the tinted dark palette tone when it already passes AA', () => {
      const textColor = getMostReadableColor(
        THEME_COLOR_HEX.lime,
        defaultOptions
      )

      expect(textColor).toBe('#27272a')
    })

    it('falls back to pure white or black when tinted palette tones fail AA', () => {
      const textColor = getMostReadableColor('#808080', defaultOptions)

      expect(['#000000', '#ffffff']).toContain(textColor)
      expect(getContrastRatio(textColor, '#808080')).toBeGreaterThanOrEqual(
        MIN_CONTRAST_RATIO
      )
    })
  })

  describe('custom colors and edge cases', () => {
    it.each([
      '#777777',
      '#808080',
      '#336699',
      '#996633',
      '#00ff00',
      '#000000',
      '#ffffff'
    ])('returns readable text for %s', color => {
      const textColor = getMostReadableColor(color, defaultOptions)

      expect(getContrastRatio(textColor, color)).toBeGreaterThanOrEqual(
        MIN_CONTRAST_RATIO
      )
    })

    it('composites color-mix backgrounds over the surface color', () => {
      const background = 'color-mix(in srgb, rgb(33 150 243) 20%, transparent)'
      const textColor = getMostReadableColor(background, {
        palette: BG_THEME.zinc,
        surfaceColor: '#ffffff'
      })

      expect(textColor).toBe('#27272a')
      expect(
        getContrastRatio(textColor, background, '#ffffff')
      ).toBeGreaterThanOrEqual(MIN_CONTRAST_RATIO)
    })

    it('composites rgba backgrounds over the surface color', () => {
      const background = 'rgba(33, 150, 243, 0.2)'
      const textColor = getMostReadableColor(background, {
        palette: BG_THEME.zinc,
        surfaceColor: '#ffffff'
      })

      expect(textColor).toBe('#27272a')
      expect(
        getContrastRatio(textColor, background, '#ffffff')
      ).toBeGreaterThanOrEqual(MIN_CONTRAST_RATIO)
    })

    it('falls back to the fallback background for invalid colors', () => {
      const textColor = getMostReadableColor('not-a-color', {
        palette: BG_THEME.zinc,
        fallbackBackground: THEME_COLOR_HEX.blue
      })

      expect(
        getContrastRatio(textColor, THEME_COLOR_HEX.blue)
      ).toBeGreaterThanOrEqual(MIN_CONTRAST_RATIO)
    })

    it('supports oklch palette values', () => {
      const textColor = getMostReadableColor('#000000', {
        palette: BG_THEME.mauve
      })

      expect(getContrastRatio(textColor, '#000000')).toBeGreaterThanOrEqual(
        MIN_CONTRAST_RATIO
      )
    })

    it('validates supported colors', () => {
      expect(isColorValid('#2196f3')).toBe(true)
      expect(isColorValid('rgb(30 136 229)')).toBe(true)
      expect(isColorValid('not-a-color')).toBe(false)
    })
  })

  describe('getContrastRatio', () => {
    it('returns the WCAG contrast ratio between colors', () => {
      expect(getContrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 1)
      expect(getContrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 1)
    })

    it('returns 0 for invalid colors', () => {
      expect(getContrastRatio('not-a-color', '#ffffff')).toBe(0)
      expect(getContrastRatio('#ffffff', 'not-a-color')).toBe(0)
    })
  })
})
