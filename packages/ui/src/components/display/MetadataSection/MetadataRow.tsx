import type { ReactNode } from 'react'

import { Flex, Icon, Text, WithDivide } from '@/components/primitives'
import { colorWithOpacity } from '@/system'

export interface MetadataRowProps {
  icon: string
  label: ReactNode
  vertical?: boolean
  children: ReactNode
}

export function MetadataRow({
  icon,
  label,
  vertical = false,
  children
}: MetadataRowProps) {
  return (
    <WithDivide
      color={{
        base: 'bg-200',
        dark: colorWithOpacity('bg-700', '30%')
      }}
    >
      <Flex
        align={{ base: 'start', sm: vertical ? 'start' : 'center' }}
        direction={vertical ? 'column' : { base: 'column', sm: 'row' }}
        gap={vertical ? 'sm' : { base: 'xs', sm: 'xl' }}
        justify="between"
        minWidth="0"
        p="md"
        width="100%"
      >
        <Flex align="center" flexShrink="0" gap="sm" minWidth="0">
          <Icon color="muted" icon={icon} />
          <Text as="h3" color="muted" weight="medium">
            {label}
          </Text>
        </Flex>
        <Flex
          align={{ base: 'start', sm: vertical ? 'stretch' : 'center' }}
          direction={vertical ? 'column' : 'row'}
          flex={vertical ? undefined : '1'}
          justify={vertical ? 'start' : { sm: 'end' }}
          minWidth="0"
          width={vertical ? '100%' : undefined}
        >
          {children}
        </Flex>
      </Flex>
    </WithDivide>
  )
}
