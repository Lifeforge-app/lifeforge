import type { Meta, StoryObj } from '@storybook/react-vite'

import { Box, Stack, Text } from '@/components/primitives'

import { SectionHeader } from './SectionHeader'

const meta = {
  component: SectionHeader,
  title: 'DataDisplay/SectionHeader'
} satisfies Meta<typeof SectionHeader>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  render: () => (
    <Box p="xl" width="36em">
      <Stack gap="sm">
        <SectionHeader title="Details" />
        <Text color="muted">Section content</Text>
      </Stack>
    </Box>
  )
}
