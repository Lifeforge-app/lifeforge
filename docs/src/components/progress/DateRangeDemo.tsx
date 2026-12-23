import { useState } from 'react'
import {
  DateInput,
  ModalManager,
  ModalProvider
} from '@lifeforge/ui'

export default function DateRangeDemo() {
  const [value, setValue] = useState<Date | null>(new Date(2026, 11, 15))

  return (
    <ModalProvider>
      <ModalManager />
      <DateInput
        endDate={new Date(2026, 11, 31)}
        icon="tabler:calendar-event"
        label="December 2026"
        namespace={false}
        startDate={new Date(2026, 11, 1)}
        value={value}
        onChange={setValue}
      />
    </ModalProvider>
  )
}
