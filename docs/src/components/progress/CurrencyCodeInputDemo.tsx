import { useState } from 'react'
import { CurrencyCodeInput } from '@lifeforge/ui'

export default function CurrencyCodeInputDemo() {
  const [value, setValue] = useState('USD')

  return (
    <CurrencyCodeInput
      allowNone
      icon="tabler:currency-dollar"
      label="Currency"
      value={value}
      onChange={setValue}
    />
  )
}
