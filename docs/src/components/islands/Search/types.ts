export type SearchStatus = 'idle' | 'loading' | 'empty' | 'unavailable'

export interface SearchRow {
  excerpt?: string
  href: string
  isGroup: boolean
  title: string
}

export interface SearchGroupData {
  children: { index: number; row: SearchRow }[]
  header: SearchRow
}

export interface SearchSubResult {
  title: string
  url: string
  excerpt: string
}

export interface ResultData {
  url: string
  meta: Record<string, string>
  sub_results: SearchSubResult[]
}
