import { createContext, useContext } from 'react'

import type { ScrollbarHandle } from '@lifeforge/ui'

import type { FontPreviewLanguage } from '../tabs/previewText'

interface FontFamilySelectorContextValue {
  previewLanguage: FontPreviewLanguage
  scrollableRef: React.RefObject<ScrollbarHandle | null>
  selectedFont: string | null
  setPreviewLanguage: (language: FontPreviewLanguage) => void
  setSelectedFont: (font: string | null) => void
}

const FontFamilySelectorContext =
  createContext<FontFamilySelectorContextValue | null>(null)

export function useFontFamilySelector(): FontFamilySelectorContextValue {
  const context = useContext(FontFamilySelectorContext)

  if (!context) {
    throw new Error(
      'useFontFamilySelector must be used within a FontFamilySelectorContext'
    )
  }

  return context
}

export { FontFamilySelectorContext }
