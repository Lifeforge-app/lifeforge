import type { Meta, StoryObj } from '@storybook/react-vite'

import { Flex } from '@/components/primitives'

import { LifeForgeLogo } from './index'

const meta = {
  args: {
    showText: true,
    size: 'md'
  },
  argTypes: {
    mb: { control: false },
    showText: { control: 'boolean' },
    size: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg']
    }
  },
  component: LifeForgeLogo,
  title: 'DataDisplay/LifeForgeLogo'
} satisfies Meta<typeof LifeForgeLogo>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Sizes: Story = {
  render: () => (
    <Flex align="center" gap="xl" p="3xl" wrap="wrap">
      <LifeForgeLogo size="sm" />
      <LifeForgeLogo size="md" />
      <LifeForgeLogo size="lg" />
    </Flex>
  )
}

export const IconOnly: Story = {
  args: {
    showText: false,
    size: 'lg'
  }
}
