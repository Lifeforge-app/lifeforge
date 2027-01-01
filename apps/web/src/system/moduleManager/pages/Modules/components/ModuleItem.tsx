import { useTranslation } from 'react-i18next'

import { moduleUnlockStore, useAuth } from '@lifeforge/api'
import type { Module } from '@lifeforge/configs'
import {
  Box,
  Card,
  ContextMenu,
  ContextMenuItem,
  Flex,
  Icon,
  TAILWIND_PALETTE,
  TagChip,
  Text,
  colorWithOpacity,
  useModalStore
} from '@lifeforge/ui'

import { useUnlockedModules } from '@/core/hooks/useUnlockedModules'

import ModifyModuleLockModal from '../../../modals/ModifyModuleLockModal'

function ModuleItem({ module }: { module: Module }) {
  const { t, i18n } = useTranslation([
    `apps.${module.name}`,
    'common.module-manager'
  ])

  const { t: tLock } = useTranslation('common.module-lock')
  const { userData } = useAuth()
  const unlockedModules = useUnlockedModules()
  const { open } = useModalStore()

  const translatedTitle = i18n.exists(`apps.${module.name}:title`)
    ? t(`apps.${module.name}:title`)
    : module.displayName

  const locked = Boolean(
    userData?.preferences.lockedModules.includes(module.id)
  )
  const unlockedInTab = unlockedModules.has(module.namespace)

  return (
    <Card gap="md" minWidth="0">
      <Flex align="start" gap="md">
        <Flex
          align={{ base: 'stretch', md: 'start' }}
          direction={{ base: 'column', md: 'row' }}
          flex="1"
          gap="md"
          minWidth="0"
        >
          <Flex
            centered
            shadow
            bg={colorWithOpacity('custom-500', '20%')}
            flexShrink="0"
            height="3em"
            r="lg"
            width="3em"
          >
            <Icon color="primary" icon={module.icon} size="1.5em" />
          </Flex>
          <Box minWidth="0">
            <Flex align="center" gap="sm">
              <Text truncate as="h3" size="lg" weight="semibold">
                {translatedTitle}
              </Text>
            </Flex>
            <Text color="muted" size="sm">
              v{module.version}
            </Text>
          </Box>
        </Flex>
        <Flex align="center" gap="sm">
          {locked && (
            <TagChip
              as="span"
              icon={unlockedInTab ? 'tabler:lock-open' : 'tabler:lock'}
              label={tLock(unlockedInTab ? 'card.unlocked' : 'card.locked')}
              width="min-content"
              color={TAILWIND_PALETTE.yellow[500]}
            />
          )}
          <ContextMenu>
            {locked && unlockedInTab && (
              <ContextMenuItem
                icon="tabler:lock"
                label="menu.lockNow"
                namespace="common.module-lock"
                onClick={() => {
                  moduleUnlockStore.lock(module.namespace)
                }}
              />
            )}
            <ContextMenuItem
              icon={locked ? 'tabler:lock-open' : 'tabler:lock'}
              label={locked ? 'menu.removeLock' : 'menu.lockModule'}
              namespace="common.module-lock"
              onClick={() => {
                open(ModifyModuleLockModal, {
                  moduleId: module.id,
                  moduleName: translatedTitle,
                  locked: !locked
                })
              }}
            />
          </ContextMenu>
        </Flex>
      </Flex>
      <Text as="p" color="muted" leading="relaxed" lineClamp={2}>
        {i18n.exists(`apps.${module.name}:description`)
          ? t([`apps.${module.name}:description`])
          : module.description}
      </Text>
      <Box style={{ marginTop: 'auto' }}>
        {module.author && (
          <Flex asChild align="center" gap="sm">
            <Text color="muted">
              <Icon icon="tabler:user" size="1.1em" />
              {module.author.split('<')[0]?.trim()}
            </Text>
          </Flex>
        )}
      </Box>
    </Card>
  )
}

export default ModuleItem
