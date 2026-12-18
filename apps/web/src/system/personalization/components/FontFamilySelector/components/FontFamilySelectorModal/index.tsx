import { useRef, useState } from 'react'

import type { ScrollbarHandle } from '@lifeforge/ui'
import {
  Box,
  Button,
  ModalHeader,
  Scrollbar,
  Stack,
  toast,
  usePersonalization
} from '@lifeforge/ui'

import { useUserPersonalization } from '@/core/providers/features/UserPersonalizationProvider'

import PreviewTextSelector from './components/PreviewTextSelector'
import { FontFamilySelectorContext } from './contexts/FontFamilySelectorContext'
import { FONT_PICKER_TABS, useTabbedView } from './tabs'
import type { FontPreviewLanguage } from './tabs/previewText'

function FontFamilySelectorModal({ onClose }: { onClose: () => void }) {
  const { fontFamily } = usePersonalization()
  const { changeFontFamily } = useUserPersonalization()
  const [selectedFont, setSelectedFont] = useState<string | null>(fontFamily)

  const [previewLanguage, setPreviewLanguage] =
    useState<FontPreviewLanguage>('en')

  const scrollableRef = useRef<ScrollbarHandle>(null)
  const TabbedView = useTabbedView()

  return (
    <FontFamilySelectorContext
      value={{
        previewLanguage,
        scrollableRef,
        selectedFont,
        setPreviewLanguage,
        setSelectedFont
      }}
    >
      <Stack flex="1" gap="md" height="100%" minHeight="60vh" minWidth="60vw">
        <ModalHeader
          icon="tabler:text-size"
          namespace="common.personalization"
          title="fontFamily.modals.fontFamilySelector"
          onClose={onClose}
        />
        <TabbedView.Root>
          <TabbedView.Selector />
          <Box flex="1" height="100%" minHeight="0" width="100%">
            <Scrollbar ref={scrollableRef}>
              <Stack gap="md" width="100%">
                <PreviewTextSelector />
                <Stack minHeight="0" width="100%">
                  {Object.entries(FONT_PICKER_TABS).map(
                    ([tabId, { Component }]) => (
                      <TabbedView.When
                        key={tabId}
                        tabId={tabId as keyof typeof FONT_PICKER_TABS}
                      >
                        <Component />
                      </TabbedView.When>
                    )
                  )}
                </Stack>
              </Stack>
            </Scrollbar>
          </Box>
        </TabbedView.Root>
        {selectedFont && selectedFont !== fontFamily && (
          <Button
            icon="tabler:check"
            mt="lg"
            onClick={() => {
              changeFontFamily(selectedFont)
              onClose()
              toast.success('Font family changed successfully!')
            }}
          >
            Select
          </Button>
        )}
      </Stack>
    </FontFamilySelectorContext>
  )
}

export default FontFamilySelectorModal
