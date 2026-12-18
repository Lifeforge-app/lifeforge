import { useTranslation } from 'react-i18next'

import { Flex, Icon, Listbox, ListboxOption, Text } from '@lifeforge/ui'

import { useFontFamilySelector } from '../contexts/FontFamilySelectorContext'
import { FONT_PREVIEW_OPTIONS } from '../tabs/previewText'

function PreviewTextSelector() {
  const { t } = useTranslation('common.personalization')
  const { previewLanguage, setPreviewLanguage } = useFontFamilySelector()

  const selectedOption = FONT_PREVIEW_OPTIONS.find(
    option => option.value === previewLanguage
  )

  return (
    <Listbox
      minWidth={{ base: '100%', md: '14em' }}
      renderContent={() => (
        <Flex align="center" gap="sm" minWidth="0">
          <Icon color="muted" icon="tabler:language" />
          <Text color="muted" whiteSpace="nowrap">
            {t('fontFamily.inputs.previewText')}:
          </Text>
          <Text truncate weight="medium">
            {selectedOption?.label}
          </Text>
        </Flex>
      )}
      value={previewLanguage}
      onChange={setPreviewLanguage}
    >
      {FONT_PREVIEW_OPTIONS.map(option => (
        <ListboxOption
          key={option.value}
          label={option.label}
          value={option.value}
        />
      ))}
    </Listbox>
  )
}

export default PreviewTextSelector
