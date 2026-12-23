import { useState } from 'react'
import { Box, ListboxInput, ListboxOption, Text } from '@lifeforge/ui'

const OPTIONS = [
  { icon: 'tabler:apple', label: 'Fruits', value: 'fruits' },
  { icon: 'tabler:carrot', label: 'Vegetables', value: 'vegetables' },
  { icon: 'tabler:bread', label: 'Bakery', value: 'bakery' },
  { icon: 'tabler:cheese', label: 'Dairy', value: 'dairy' }
]

function MultipleDemo() {
  const [value, setValue] = useState<string[]>(['fruits', 'bakery'])

  return (
    <ListboxInput
      icon="tabler:category"
      label="Categories"
      multiple
      namespace={false}
      renderContent={() => (
        <Text truncate>
          {value.length > 0 ? value.join(', ') : 'Select categories'}
        </Text>
      )}
      value={value}
      onChange={setValue}
    >
      {OPTIONS.map(option => (
        <ListboxOption
          key={option.value}
          icon={option.icon}
          label={option.label}
          value={option.value}
        />
      ))}
    </ListboxInput>
  )
}

function DisabledOptionsDemo() {
  const [value, setValue] = useState('')

  return (
    <ListboxInput
      icon="tabler:category"
      label="Categories"
      namespace={false}
      renderContent={selected =>
        selected ? (
          <Text truncate>
            {OPTIONS.find(option => option.value === selected)?.label}
          </Text>
        ) : (
          <Text color="muted">Select a category</Text>
        )
      }
      value={value}
      onChange={setValue}
    >
      {OPTIONS.map((option, index) => (
        <ListboxOption
          key={option.value}
          disabled={index === 2}
          icon={option.icon}
          label={index === 2 ? `${option.label} (unavailable)` : option.label}
          value={option.value}
        />
      ))}
    </ListboxInput>
  )
}

export default function ListboxDemo({
  variant = 'multiple'
}: {
  variant?: 'multiple' | 'disabled'
}) {
  return (
    <Box width="100%">
      {variant === 'multiple' ? <MultipleDemo /> : <DisabledOptionsDemo />}
    </Box>
  )
}
