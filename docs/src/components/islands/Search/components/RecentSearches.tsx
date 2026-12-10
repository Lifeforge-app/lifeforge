import { Box, Button, Card, Text, WithDivide, surface } from '@lifeforge/ui'

import { useSearchContext } from '../contexts/SearchContext'

export function RecentSearches() {
  const { recent, removeRecent, runRecent } = useSearchContext()

  return (
    <Box>
      <Text as="p" color="muted" pb="xs" px="sm" size="sm">
        Recent searches
      </Text>
      <Box>
        {recent.map(term => (
          <WithDivide key={term} axis="y">
            <Box>
              <Card
                isInteractive
                align="center"
                as="button"
                bg={surface.defaultInteractive}
                direction="row"
                justify="between"
                pr="sm"
                py="sm"
                shadow={false}
                type="button"
                width="100%"
                onClick={() => runRecent(term)}
              >
                <Text color={{ base: 'bg-700', dark: 'bg-300' }}>{term}</Text>
                <Button
                  icon="tabler:x"
                  p="sm"
                  variant="plain"
                  onClick={event => {
                    event.stopPropagation()
                    removeRecent(term)
                  }}
                />
              </Card>
            </Box>
          </WithDivide>
        ))}
      </Box>
    </Box>
  )
}
