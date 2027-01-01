import _ from 'lodash'
import { useState } from 'react'

import { useModuleTranslation } from '@lifeforge/localization'

import { ContextMenu } from '@/components/overlays'
import { Box, Flex, Icon, Text } from '@/components/primitives'

import { SidebarActionButton } from './SidebarActionButton'
import * as styles from './SidebarItemContent.css'

export function SidebarItemContent({
  label,
  sidebarExpanded,
  isMainSidebarItem,
  number,
  contextMenuItems,
  active,
  onCancelButtonClick,
  namespace,
  actionButtonProps,
  hasSubsection,
  indicatorIcon
}: {
  label: string | React.ReactElement
  sidebarExpanded: boolean
  isMainSidebarItem: boolean
  number?: number
  contextMenuItems?: React.ReactElement
  active: boolean
  onCancelButtonClick?: () => void
  namespace?: string | false
  actionButtonProps?: {
    icon: string
    onClick: () => void
  }
  hasSubsection: boolean
  indicatorIcon?: string
}) {
  const { t } = useModuleTranslation(
    namespace === false
      ? []
      : namespace
        ? [namespace, 'common.sidebar']
        : ['common.sidebar']
  )

  const [isMenuOpen, setIsMenuOpen] = useState(false)

  if (isMainSidebarItem && !sidebarExpanded) {
    return null
  }

  return (
    <>
      <Flex align="center" gap="md" justify="between" minWidth="0" width="100%">
        {(() => {
          if (!isMainSidebarItem) {
            return (
              <Box asChild flexGrow="1" minWidth="0">
                <Text truncate as="div">
                  {typeof label === 'string' && namespace !== false
                    ? t([
                        `${namespace}:sidebar.${_.camelCase(label)}`,
                        `sidebar.${_.camelCase(label)}`,
                        label
                      ])
                    : label}{' '}
                  {number !== undefined && hasSubsection && (
                    <Text
                      as="span"
                      color={{
                        base: 'bg-400',
                        dark: 'bg-600'
                      }}
                      size="sm"
                    >
                      ({number})
                    </Text>
                  )}
                </Text>
              </Box>
            )
          }

          return (
            sidebarExpanded && (
              <Flex
                align="center"
                justify="between"
                minWidth="0"
                overflow="hidden"
                style={{ gap: '0.75em' }}
                width="100%"
              >
                <Box asChild minWidth="0" width="100%">
                  <Text truncate>
                    {typeof label === 'string'
                      ? t(`common.sidebar:apps.${label}.title`)
                      : label}
                  </Text>
                </Box>
                {indicatorIcon && (
                  <Box flexShrink="0">
                    <Icon color="muted" icon={indicatorIcon} size="1.1em" />
                  </Box>
                )}
              </Flex>
            )
          )
        })()}
        {number !== undefined && !hasSubsection && (
          <Box flexShrink="0">
            <Text
              as="span"
              className={
                !isMenuOpen &&
                !(onCancelButtonClick !== undefined && active) &&
                contextMenuItems !== undefined
                  ? styles.numberBadgeGroupHoverHide
                  : undefined
              }
              size="sm"
              style={{
                display:
                  isMenuOpen || (onCancelButtonClick !== undefined && active)
                    ? 'none'
                    : undefined,
                whiteSpace: 'nowrap'
              }}
            >
              {number.toLocaleString()}
            </Text>
          </Box>
        )}
      </Flex>
      {actionButtonProps && (
        <SidebarActionButton
          icon={actionButtonProps.icon}
          onClick={actionButtonProps.onClick}
        />
      )}
      {!active && contextMenuItems !== undefined && (
        <ContextMenu
          componentProps={{
            button: {
              className: styles.contextMenuGroupHoverShow,
              p: 'sm'
            }
          }}
          onOpenChange={setIsMenuOpen}
        >
          {contextMenuItems}
        </ContextMenu>
      )}
      {contextMenuItems === undefined && <Box flexShrink="0" />}
    </>
  )
}
