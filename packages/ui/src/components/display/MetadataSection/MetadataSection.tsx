import type { ComponentProps, ReactNode } from 'react'

import { Card, type CardProps } from '@/components/layout'
import { Stack } from '@/components/primitives'
import { surface } from '@/system'

import { SectionHeader } from '../SectionHeader'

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
      <SectionHeader title={title} />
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
