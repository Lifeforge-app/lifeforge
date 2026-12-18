export const FONT_PREVIEW_OPTIONS = [
  {
    label: 'English',
    value: 'en'
  },
  {
    label: '中文',
    value: 'zh'
  }
] as const

export type FontPreviewLanguage = (typeof FONT_PREVIEW_OPTIONS)[number]['value']

export const FONT_PREVIEW_TEXTS: Record<FontPreviewLanguage, string> = {
  en: 'The quick brown fox jumps over the lazy dog',
  zh: '人人生而自由，在尊严和权利上一律平等。他们赋有理性和良心，并应以兄弟关系的精神相对待。'
}
