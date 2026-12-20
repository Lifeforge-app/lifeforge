import type { Meta, StoryObj } from '@storybook/react-vite'
import { useState } from 'react'

import { CurrencyCodeInput } from './index'

const meta = {
  argTypes: {
    onChange: {
      control: false
    },
    value: {
      control: false
    }
  },
  component: CurrencyCodeInput,
  title: 'Inputs/CurrencyCodeInput'
} satisfies Meta<typeof CurrencyCodeInput>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  args: {
    allowNone: false,
    icon: 'tabler:currency-dollar',
    label: 'Currency',
    onChange: () => {},
    value: ''
  },
  render: function Render(args) {
    const [value, setValue] = useState('USD')

    return <CurrencyCodeInput {...args} value={value} onChange={setValue} />
  }
}

export const OptionalWithNone: Story = {
  args: {
    allowNone: true,
    icon: 'tabler:currency-dollar',
    label: 'Currency',
    noneLabel: 'None',
    onChange: () => {},
    value: ''
  },
  render: function Render(args) {
    const [value, setValue] = useState('')

    return <CurrencyCodeInput {...args} value={value} onChange={setValue} />
  }
}

export const Required: Story = {
  args: {
    icon: 'tabler:currency-dollar',
    label: 'Currency',
    onChange: () => {},
    required: true,
    value: 'MYR'
  },
  render: function Render(args) {
    const [value, setValue] = useState('MYR')

    return <CurrencyCodeInput {...args} value={value} onChange={setValue} />
  }
}

export const Disabled: Story = {
  args: {
    disabled: true,
    icon: 'tabler:currency-dollar',
    label: 'Currency',
    onChange: () => {},
    value: 'EUR'
  },
  render: args => <CurrencyCodeInput {...args} />
}

export const WithErrorMessage: Story = {
  args: {
    errorMsg: 'Currency is invalid',
    icon: 'tabler:currency-dollar',
    label: 'Currency',
    onChange: () => {},
    value: ''
  },
  render: args => <CurrencyCodeInput {...args} />
}

export const PlainVariant: Story = {
  args: {
    allowNone: true,
    icon: 'tabler:currency-dollar',
    label: 'Currency',
    noneLabel: 'None',
    onChange: () => {},
    value: 'SGD',
    variant: 'plain'
  },
  render: function Render(args) {
    const [value, setValue] = useState('SGD')

    return <CurrencyCodeInput {...args} value={value} onChange={setValue} />
  }
}
