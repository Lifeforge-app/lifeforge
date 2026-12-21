import { useState } from 'react'
import {
  ModalManager,
  ModalProvider,
  SliderInput
} from '@lifeforge/ui'

export default function SliderInputDemo() {
  const [value, setValue] = useState(0)

  return (
    <ModalProvider>
      <ModalManager />
      <SliderInput
        center={0}
        icon="tabler:arrows-horizontal"
        label="Offset"
        max={50}
        min={-50}
        namespace={false}
        value={value}
        onChange={setValue}
      />
    </ModalProvider>
  )
}
