import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

import type { Module } from '@lifeforge/configs'
import { useFederation } from '@lifeforge/federation'
import {
  EmptyStateScreen,
  Grid,
  ModuleHeader,
  SectionHeader,
  Stack,
  Text,
  WithQuery,
  usePersonalization
} from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

import ModuleItem from './components/ModuleItem'

function Modules() {
  const { categoryTranslations } = useFederation()
  const { language } = usePersonalization()
  const modulesQuery = useQuery(forgeAPI.moduleManager.list.queryOptions())

  const groupedModules = useMemo(() => {
    if (!modulesQuery.data) return {}

    const groups: Record<string, Module[]> = {}

    for (const mod of modulesQuery.data) {
      const category = mod.category || 'Miscellaneous'

      if (!groups[category]) {
        groups[category] = []
      }

      groups[category].push(mod)
    }

    return groups
  }, [modulesQuery.data])

  const orderedCategories = useMemo(() => {
    const categoryOrder = Object.keys(categoryTranslations)

    return Object.entries(groupedModules).sort(([a], [b]) => {
      const aIndex = categoryOrder.indexOf(a.toLowerCase())
      const bIndex = categoryOrder.indexOf(b.toLowerCase())

      if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex
      if (aIndex !== -1) return -1
      if (bIndex !== -1) return 1

      return a.localeCompare(b)
    })
  }, [groupedModules, categoryTranslations])

  function getCategoryName(category: string): string {
    const translations = categoryTranslations[category.toLowerCase()]

    if (translations) {
      return translations[language] || category
    }

    return category
  }

  return (
    <>
      <ModuleHeader
        icon="tabler:apps"
        namespace="common.module-manager"
        title="modules"
      />
      <WithQuery query={modulesQuery}>
        {modules =>
          modules.length > 0 ? (
            <Stack gap="2xl" mb="2xl">
              {orderedCategories.map(([category, mods]) => (
                <Stack key={category} as="section">
                  <SectionHeader
                    title={
                      <>
                        {getCategoryName(category)}
                        <Text color="muted" ml="sm" size="sm">
                          ({mods.length})
                        </Text>
                      </>
                    }
                  />
                  <Grid gap="md" templateCols={{ base: 1, md: 2, lg: 3 }}>
                    {mods.map(mod => (
                      <ModuleItem key={mod.name} module={mod} />
                    ))}
                  </Grid>
                </Stack>
              ))}
            </Stack>
          ) : (
            <EmptyStateScreen
              icon="tabler:apps-off"
              message={{
                id: 'modules',
                namespace: 'common.module-manager'
              }}
            />
          )
        }
      </WithQuery>
    </>
  )
}

export default Modules
