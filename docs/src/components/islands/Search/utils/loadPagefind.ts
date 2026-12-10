import type { ResultData } from '../types'

interface Pagefind {
  options: (options: Record<string, unknown>) => Promise<void>
  search: (
    query: string,
    options?: Record<string, unknown>
  ) => Promise<{ results: { data: () => Promise<ResultData> }[] }>
}

const PAGE_FIND_URL = '/pagefind/pagefind.js'

let pagefind: Pagefind | null = null
let pagefindLoading: Promise<Pagefind | null> | null = null

export function loadPagefind(): Promise<Pagefind | null> {
  if (pagefind) return Promise.resolve(pagefind)

  if (!pagefindLoading) {
    pagefindLoading = import(/* @vite-ignore */ PAGE_FIND_URL)
      .then(async (module: unknown) => {
        const instance = module as Pagefind

        await instance.options({ excerptLength: 32 })
        pagefind = instance

        return instance
      })
      .catch(() => null)
  }

  return pagefindLoading
}
