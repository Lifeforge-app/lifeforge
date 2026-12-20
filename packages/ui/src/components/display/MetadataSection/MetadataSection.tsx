import type { ComponentProps, ReactNode } from 'react'

import { Card, type CardProps } from '@/components/layout'
import { Box, Flex, Stack, Text } from '@/components/primitives'
import { surface } from '@/system'

export function MetadataSection({
  title,
  children,
  cardProps,
  ...stackProps
}: {
  title?: ReactNode
  children: ReactNode
  cardProps?: Partial<CardProps>
} & Omit<ComponentProps<typeof Stack>, 'children' | 'direction' | 'gap'>) {
  return (
    <Stack gap="sm" {...stackProps}>
      {title !== undefined && title !== null && title !== '' && (
        <Flex align="center" gap="sm" pl="md" position="relative">
          <Box
            bg="custom-500"
            bottom="0"
            left="0"
            position="absolute"
            r="full"
            top="0"
            width="0.25rem"
          />
          <Text as="h2" size="lg" weight="semibold">
            {title}
          </Text>
        </Flex>
      )}
      <Card
        bg={surface.light}
        gap="none"
        overflow="hidden"
        p="none"
        width="100%"
        {...cardProps}
      >
        {children}
      </Card>
    </Stack>
  )
}
