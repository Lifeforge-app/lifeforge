import { useState } from 'react'
import {
  ColorInput,
  ModalManager,
  ModalProvider
} from '@lifeforge/ui'

export default function ColorInputDemo() {
  const [value, setValue] = useState('#8b5cf6')

  return (
    <ModalProvider>
      <ModalManager />
      <ColorInput
        icon="tabler:brush"
        label="Accent color"
        namespace={false}
        value={value}
        onChange={setValue}
      />
    </ModalProvider>
  )
}
