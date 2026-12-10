import { createContext, useContext, type ReactNode } from 'react'

import { useSearch } from '../hooks/useSearch'
import { useSearchDialog } from '../hooks/useSearchDialog'

type SearchContextValue = ReturnType<typeof useSearch> &
  ReturnType<typeof useSearchDialog> & {
    runRecent: (term: string) => void
    selectResult: () => void
  }

const SearchContext = createContext<SearchContextValue | null>(null)

export function SearchProvider({ children }: { children: ReactNode }) {
  const search = useSearch()
  const dialog = useSearchDialog(search.refreshRecent)

  const value: SearchContextValue = {
    ...search,
    ...dialog,
    runRecent: term => {
      search.setQuery(term)
      dialog.focusInput()
    },
    selectResult: () => {
      search.saveQuery()
      dialog.close()
    }
  }

  return <SearchContext value={value}>{children}</SearchContext>
}

export function useSearchContext() {
  const context = useContext(SearchContext)

  if (!context) {
    throw new Error('useSearchContext must be used within a SearchProvider')
  }

  return context
}
