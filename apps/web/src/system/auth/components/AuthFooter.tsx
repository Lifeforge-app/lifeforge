import { Stack, Text } from '@lifeforge/ui'

function AuthFooter() {
  return (
    <Stack centered as="footer" mt="xl">
      <Text align="center" color="muted" size="sm">
        A project by{' '}
        <Text
          as="a"
          color="primary"
          href="https://melvinchia.dev"
          rel="noreferrer"
          style={{
            textDecoration: 'underline'
          }}
          target="_blank"
        >
          Melvin Chia
        </Text>{' '}
        licensed under{' '}
        <Text
          as="a"
          color="primary"
          href="https://polyformproject.org/licenses/noncommercial/1.0.0"
          rel="noreferrer"
          style={{
            textDecoration: 'underline'
          }}
          target="_blank"
        >
          PolyForm Noncommercial 1.0.0
        </Text>
        .
      </Text>
    </Stack>
  )
}

export default AuthFooter
