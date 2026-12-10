import { Box, Card, Flex, Grid, Text } from '@lifeforge/ui'

import Section from '../components/Section'

function PrivateKeySection({
  secretKey,
  fingerprint,
  createdAt,
  host,
  qr
}: {
  secretKey: string
  fingerprint: string
  createdAt: Date
  host: string
  qr: string
}) {
  const generatedAt = createdAt.toISOString().replace('T', ' ').slice(0, 19)

  const fields = [
    { label: 'Fingerprint', value: fingerprint },
    { label: 'Generated', value: `${generatedAt} UTC` },
    { label: 'Host', value: host },
    { label: 'Decrypts', value: 'env/secrets.enc.env' }
  ]

  return (
    <Section title="Private key">
      <Card as="pre" bg="white" className="lf-key">
        <Text
          as="code"
          color="bg-950"
          whiteSpace="pre-wrap"
          wordBreak="break-all"
        >
          {secretKey}
        </Text>
      </Card>

      <Flex align="start" gap="lg">
        <Grid as="dl" gap="md" style={{ flex: 1 }} templateCols={2}>
          {fields.map(field => (
            <Box key={field.label}>
              <Text
                as="dt"
                color="muted"
                size="xs"
                tracking="wide"
                transform="uppercase"
                weight="semibold"
              >
                {field.label}
              </Text>
              <Text as="dd" color="bg-950">
                {field.value}
              </Text>
            </Box>
          ))}
        </Grid>
        {qr && (
          <Box
            shadow
            bg="white"
            className="lf-qr"
            dangerouslySetInnerHTML={{ __html: qr }}
            p="sm"
            r="md"
          />
        )}
      </Flex>
    </Section>
  )
}

export default PrivateKeySection
