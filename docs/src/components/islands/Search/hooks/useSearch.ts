import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import type { ResultData, SearchGroupData, SearchStatus } from '../types'
import { loadPagefind } from '../utils/loadPagefind'
import {
  readRecentSearches,
  removeRecentSearch,
  saveRecentSearch
} from '../utils/recentSearches'
import { toCleanUrl } from '../utils/toCleanUrl'

const MAX_PAGES = 6
const MAX_SECTIONS = 4

export function useSearch() {
  const bodyRef = useRef<HTMLDivElement>(null)
  const requestId = useRef(0)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<ResultData[]>([])
  const [recent, setRecent] = useState<string[]>([])
  const [activeIndex, setActiveIndex] = useState(-1)
  const [status, setStatus] = useState<SearchStatus>('idle')

  const groups = useMemo<SearchGroupData[]>(
    () =>
      results.map((result, groupIndex) => {
        // The group header is a link too, so it occupies a slot in the flat
        // list; every previous group is one header plus its sections.
        const rowOffset =
          results
            .slice(0, groupIndex)
            .reduce(
              (total, item) =>
                total + 1 + Math.min(item.sub_results.length, MAX_SECTIONS),
              0
            ) + 1

        return {
          children: result.sub_results
            .slice(0, MAX_SECTIONS)
            .map((section, sectionIndex) => ({
              index: rowOffset + sectionIndex,
              row: {
                excerpt: section.excerpt,
                href: toCleanUrl(section.url),
                isGroup: false,
                title: section.title
              }
            })),
          header: {
            href: toCleanUrl(result.url),
            isGroup: true,
            title: result.meta.title ?? result.url
          }
        }
      }),
    [results]
  )

  const rowCount = useMemo(
    () =>
      results.reduce(
        (total, result) =>
          total + 1 + Math.min(result.sub_results.length, MAX_SECTIONS),
        0
      ),
    [results]
  )

  useEffect(() => {
    if (!query) {
      setResults([])
      setStatus('idle')

      return
    }

    const request = requestId.current + 1

    requestId.current = request
    setStatus('loading')

    void (async () => {
      const instance = await loadPagefind()

      if (request !== requestId.current) return

      if (!instance) {
        setStatus('unavailable')

        return
      }

      const found = await instance.search(query)
      const data = await Promise.all(
        found.results.slice(0, MAX_PAGES).map(result => result.data())
      )

      if (request !== requestId.current) return

      setResults(data)
      setStatus(data.length ? 'idle' : 'empty')
      setActiveIndex(-1)
    })()
  }, [query])

  const handleKeyUp = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex(index => Math.min(index + 1, rowCount - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex(index => Math.max(index - 1, 0))
    } else if (event.key === 'Enter') {
      const anchor = bodyRef.current?.querySelectorAll('a')[activeIndex]

      if (anchor) {
        event.preventDefault()
        anchor.click()
      }
    }
  }

  const refreshRecent = useCallback(() => setRecent(readRecentSearches()), [])

  const removeRecent = (term: string) => setRecent(removeRecentSearch(term))

  const saveQuery = () => saveRecentSearch(query.trim())

  return {
    activeIndex,
    bodyRef,
    groups,
    handleKeyUp,
    query,
    recent,
    refreshRecent,
    removeRecent,
    saveQuery,
    setQuery,
    status
  }
}
