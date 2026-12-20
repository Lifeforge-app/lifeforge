import type { Meta, StoryObj } from '@storybook/react-vite'

import { Box, Flex, Text } from '@/components/primitives'

import { MetadataRow } from './MetadataRow'
import { MetadataSection } from './MetadataSection'

const meta = {
  argTypes: {
    children: {
      control: false,
      table: {
        type: {
          summary: 'React.ReactNode'
        }
      }
    }
  },
  component: MetadataSection,
  title: 'DataDisplay/MetadataSection'
} satisfies Meta<typeof MetadataSection>

export default meta

type Story = StoryObj<typeof meta>

const rows = [
  {
    icon: 'tabler:ruler-measure',
    label: 'Size',
    value: '6"'
  },
  {
    icon: 'tabler:palette',
    label: 'Material',
    value: 'Paper'
  },
  {
    icon: 'tabler:map-pin',
    label: 'Location',
    value: 'Johor Bahru, Malaysia'
  },
  {
    icon: 'tabler:currency-dollar',
    label: 'Price',
    value: 'MYR 4.00'
  }
]

export const Default: Story = {
  args: {
    children: null
  },
  render: () => (
    <Box p="xl" width="36em">
      <MetadataSection title="Details">
        {rows.map(row => (
          <MetadataRow key={row.label} icon={row.icon} label={row.label}>
            <Text align={{ sm: 'right' }}>{row.value}</Text>
          </MetadataRow>
        ))}
      </MetadataSection>
    </Box>
  )
}

export const WithoutTitle: Story = {
  args: {
    children: null
  },
  render: () => (
    <Box p="xl" width="36em">
      <MetadataSection>
        {rows.slice(0, 3).map(row => (
          <MetadataRow key={row.label} icon={row.icon} label={row.label}>
            <Text align={{ sm: 'right' }}>{row.value}</Text>
          </MetadataRow>
        ))}
      </MetadataSection>
    </Box>
  )
}

export const VerticalRow: Story = {
  args: {
    children: null
  },
  render: () => (
    <Box p="xl" width="36em">
      <MetadataSection title="Receipt">
        <MetadataRow icon="tabler:hash" label="Receipt No.">
          <Text align={{ sm: 'right' }}>#12345</Text>
        </MetadataRow>
        <MetadataRow vertical icon="tabler:receipt" label="Receipt">
          <Flex
            align="center"
            bg="bg-200"
            justify="center"
            p="lg"
            r="md"
            width="100%"
          >
            <Text color="muted">Receipt preview</Text>
          </Flex>
        </MetadataRow>
      </MetadataSection>
    </Box>
  )
}
