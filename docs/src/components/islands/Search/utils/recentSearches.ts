const RECENT_KEY = 'liforge-docs:recent-searches'
const MAX_RECENT = 5

export function readRecentSearches(): string[] {
  try {
    const stored = JSON.parse(localStorage.getItem(RECENT_KEY) ?? '[]')

    return Array.isArray(stored)
      ? stored.filter((item): item is string => typeof item === 'string')
      : []
  } catch {
    return []
  }
}

export function saveRecentSearch(query: string) {
  if (query.length < 2) return

  const recent = readRecentSearches().filter(item => item !== query)

  recent.unshift(query)

  try {
    localStorage.setItem(
      RECENT_KEY,
      JSON.stringify(recent.slice(0, MAX_RECENT))
    )
  } catch {
    // Storage can be unavailable in private mode; search still works.
  }
}

export function removeRecentSearch(query: string): string[] {
  const recent = readRecentSearches().filter(item => item !== query)

  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify(recent))
  } catch {
    // Storage can be unavailable in private mode; search still works.
  }

  return recent
}
