import type { ComponentProps, ReactNode } from 'react'

import { Box, Flex, Text } from '@/components/primitives'

export function SectionHeader({
  title,
  ...flexProps
}: {
  title?: ReactNode
} & Omit<ComponentProps<typeof Flex>, 'children'>) {
  if (title === undefined || title === null || title === '') {
    return null
  }

  return (
    <Flex {...flexProps} align="center" gap="sm" pl="md" position="relative">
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
  )
}
