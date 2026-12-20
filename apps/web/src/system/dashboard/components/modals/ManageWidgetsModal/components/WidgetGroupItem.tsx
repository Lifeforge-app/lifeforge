import { useTranslation } from 'react-i18next'

import { SectionHeader, Stack } from '@lifeforge/ui'

import type { WidgetEntry } from '@/system/dashboard/providers/WidgetProvider'

import ComponentListItem from './ComponentItem'

function WidgetGroupItem({
  moduleName,
  items
}: {
  moduleName: string
  items: Array<[string, WidgetEntry]>
}) {
  const { t } = useTranslation(`apps.${moduleName}`)

  return (
    <Stack as="li" gap="sm">
      <SectionHeader title={t('title')} />
      <Stack as="ul" gap="xs">
        {items.map(
          ([
            key,
            { icon, minW, minH, maxW, maxH, moduleName: itemModuleName }
          ]) => (
            <ComponentListItem
              key={key}
              icon={icon}
              id={key}
              maxH={maxH}
              maxW={maxW}
              minH={minH}
              minW={minW}
              moduleName={itemModuleName ?? undefined}
            />
          )
        )}
      </Stack>
    </Stack>
  )
}

export default WidgetGroupItem
