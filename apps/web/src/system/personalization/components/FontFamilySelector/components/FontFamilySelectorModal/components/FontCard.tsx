import type { CSSProperties, KeyboardEvent, ReactNode, Ref } from 'react'

import {
  Box,
  Card,
  Flex,
  Icon,
  Ring,
  Text,
  Transition,
  surface
} from '@lifeforge/ui'

import { useFontFamilySelector } from '../contexts/FontFamilySelectorContext'
import { FONT_PREVIEW_TEXTS } from '../tabs/previewText'

interface FontCardProps {
  actions?: ReactNode
  asButton?: boolean
  meta?: ReactNode
  previewStyle?: CSSProperties
  ref?: Ref<HTMLElement>
  selected: boolean
  title: ReactNode
  onClick: () => void
  onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void
}

function FontCard({
  actions,
  asButton = false,
  meta,
  previewStyle,
  ref,
  selected,
  title,
  onClick,
  onKeyDown
}: FontCardProps) {
  const { previewLanguage } = useFontFamilySelector()

  const handleKeyDown =
    onKeyDown ??
    (asButton
      ? undefined
      : (event: KeyboardEvent<HTMLElement>) => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onClick()
          }
        })

  return (
    <Transition duration="150ms" property="all">
      <Ring
        ref={ref}
        asChild
        ringColor="primary"
        ringWidth={selected ? '2px' : '0px'}
      >
        <Card
          isInteractive
          as={asButton ? 'button' : 'div'}
          bg={surface.lightInteractive}
          minWidth="0"
          position="relative"
          role={asButton ? undefined : 'button'}
          tabIndex={asButton ? undefined : 0}
          width="100%"
          onClick={onClick}
          onKeyDown={handleKeyDown}
        >
          <Flex align="center" gap="md" pr="2xl" width="100%">
            <Box minWidth="0">
              <Flex direction="column" minWidth="0" width="100%">
                <Box asChild minWidth="0" width="100%">
                  <Text truncate as="h3" size="lg" weight="medium">
                    {title}
                  </Text>
                </Box>
                {meta && (
                  <Text align="left" as="p" color="muted" size="sm">
                    {meta}
                  </Text>
                )}
              </Flex>
            </Box>
          </Flex>
          <Text
            as="p"
            lineClamp={previewLanguage === 'zh' ? 2 : undefined}
            mt="md"
            py="md"
            size={
              previewLanguage === 'zh'
                ? { base: 'lg', md: '2xl' }
                : { base: '2xl', md: '4xl' }
            }
            style={previewStyle}
            truncate={previewLanguage === 'en'}
          >
            {FONT_PREVIEW_TEXTS[previewLanguage]}
          </Text>
          {selected && (
            <Box asChild bottom="0.5em" position="absolute" right="0.5em">
              <Icon
                color="primary"
                icon="tabler:circle-check-filled"
                size="1.5em"
              />
            </Box>
          )}
          {actions && (
            <Box position="absolute" right="0.5em" top="0.5em">
              {actions}
            </Box>
          )}
        </Card>
      </Ring>
    </Transition>
  )
}

export default FontCard
