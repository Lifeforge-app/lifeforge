import { Card, SectionHeader, Stack } from '@lifeforge/ui'

/** Section header + card, matching the truckers-log job details modal. */
function Section({
  title,
  children
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <Stack gap="sm">
      <SectionHeader title={title} />
      <Card gap="md" width="100%">
        {children}
      </Card>
    </Stack>
  )
}

export default Section
