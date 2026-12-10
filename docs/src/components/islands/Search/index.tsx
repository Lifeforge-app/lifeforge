import { Box, Card, SearchInput, surface } from '@lifeforge/ui'

import '@/lib/i18n'

import { KeyboardHints } from './components/KeyboardHints'
import { SearchResults } from './components/SearchResults'
import { SearchProvider, useSearchContext } from './contexts/SearchContext'

function SearchDialog() {
  const {
    bodyRef,
    dialogRef,
    handleKeyUp,
    onBackdropClick,
    query,
    setQuery
  } = useSearchContext()

  return (
    <Card
      ref={dialogRef}
      as="dialog"
      className="search-dialog"
      id="search-dialog"
      overflow="hidden"
      p="md"
      r="lg"
      onClick={onBackdropClick}
    >
      <SearchInput
        bg={surface.lightInteractive}
        debounceMs={120}
        mb="md"
        namespace={false}
        searchTarget="documentation"
        value={query}
        onChange={setQuery}
        onKeyUp={handleKeyUp}
      />
      <Box
        ref={bodyRef}
        className="search-body"
        flex="1"
        id="search-results"
        minHeight="0"
        py="md"
      >
        <SearchResults />
      </Box>
      <KeyboardHints />
    </Card>
  )
}

export default function Search() {
  return (
    <SearchProvider>
      <SearchDialog />
    </SearchProvider>
  )
}
