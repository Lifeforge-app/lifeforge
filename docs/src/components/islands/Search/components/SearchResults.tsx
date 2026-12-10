import { EmptyStateScreen, LoadingScreen, Stack } from '@lifeforge/ui'

import { useSearchContext } from '../contexts/SearchContext'
import { RecentSearches } from './RecentSearches'
import { SearchGroup } from './SearchGroup'

export function SearchResults() {
  const { groups, query, recent, status } = useSearchContext()

  if (!query) {
    if (!recent.length) {
      return (
        <EmptyStateScreen
          smaller
          icon="tabler:search"
          message={{
            description: 'Type to find a page or section.',
            title: 'Search the documentation'
          }}
        />
      )
    }

    return <RecentSearches />
  }

  if (status === 'loading') return <LoadingScreen />

  if (status === 'unavailable') {
    return (
      <EmptyStateScreen
        smaller
        icon="tabler:database-off"
        message={{
          description:
            'The search index is generated at build time. Run pnpm build to try it locally.',
          title: 'Search index unavailable'
        }}
      />
    )
  }

  if (status === 'empty') {
    return (
      <EmptyStateScreen
        smaller
        icon="tabler:search-off"
        message={{
          description: 'Try a different keyword or check the spelling.',
          title: `No results for “${query}”`
        }}
      />
    )
  }

  return (
    <Stack gap="lg">
      {groups.map(group => (
        <SearchGroup key={group.header.title} group={group} />
      ))}
    </Stack>
  )
}
