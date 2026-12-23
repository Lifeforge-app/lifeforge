import { useState } from 'react'
import { ContextMenuItem, FAB, Flex, Text } from '@lifeforge/ui'

export default function FabDemo() {
  const [action, setAction] = useState('None')

  return (
    <Flex
      align="center"
      direction="column"
      gap="md"
      height="10em"
      justify="center"
      position="relative"
      width="100%"
    >
      <FAB
        icon="tabler:plus"
        menuProps={{
          bottom: '0',
          position: 'relative',
          right: '0'
        }}
        visibilityBreakpoint={false}
      >
        <ContextMenuItem
          icon="tabler:pencil"
          label="Edit"
          namespace={false}
          onClick={() => setAction('Edit')}
        />
        <ContextMenuItem
          dangerous
          icon="tabler:trash"
          label="Delete"
          namespace={false}
          onClick={() => setAction('Delete')}
        />
      </FAB>
      <Text color="muted" size="sm">
        Last action: {action}
      </Text>
    </Flex>
  )
}
