import { useState } from 'react'
import {
  DateInput,
  ModalManager,
  ModalProvider
} from '@lifeforge/ui'

export default function DateInputDemo() {
  const [value, setValue] = useState<Date | null>(new Date())

  return (
    <ModalProvider>
      <ModalManager />
      <DateInput
        hasTime
        icon="tabler:calendar-time"
        label="Date and time"
        namespace={false}
        value={value}
        onChange={setValue}
      />
    </ModalProvider>
  )
}
