import { Box, Flex, Text } from '@lifeforge/ui'

const HINTS = [
  { keys: ['↑', '↓'], label: 'Navigate' },
  { keys: ['↵'], label: 'Open' },
  { keys: ['esc'], label: 'Close' }
]

export function KeyboardHints() {
  return (
    <Flex align="center" gap="lg" justify="end" pt="sm">
      {HINTS.map(hint => (
        <Flex key={hint.label} align="center" gap="sm">
          {hint.keys.map(key => (
            <Box
              key={key}
              asChild
              bg={{ base: 'bg-200', dark: 'bg-800' }}
              px="sm"
              py="xs"
              r="sm"
            >
              <Text as="kbd" color="muted" size="sm">
                {key}
              </Text>
            </Box>
          ))}
          <Text color="muted" size="sm">
            {hint.label}
          </Text>
        </Flex>
      ))}
    </Flex>
  )
}
