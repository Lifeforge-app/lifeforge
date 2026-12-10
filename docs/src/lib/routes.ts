export interface DocPage {
  /** Full URL path, e.g. `/getting-started/introduction`. */
  href: string
  /** MDX module path, e.g. `../contents/01.getting-started/01.Introduction.mdx`. */
  source: string
  /** Kebab page slug, e.g. `introduction`. */
  slug: string
  /** Page title derived from the file name. */
  title: string
  /** Section folder slug, e.g. `getting-started`. */
  section: string
  /** Section title derived from the folder name. */
  sectionTitle: string
}

export interface DocSection {
  path: string
  title: string
  children: DocPage[]
}

const modules = import.meta.glob('../contents/*/*.mdx')

/** Converts an authored file name such as `OAuth2Providers` into a URL slug. */
export function toKebab(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase()
}

/** Converts an authored file name such as `OAuth2Providers` into a label. */
export function toTitle(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[-_]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

export const PAGE_SOURCES = Object.keys(modules).sort()

export const ROUTES: DocSection[] = Object.entries(
  PAGE_SOURCES.reduce<Record<string, DocPage[]>>((groups, source) => {
    const [, , sectionFolder, fileName] = source.split('/')

    const section = toKebab(sectionFolder.replace(/^\d+\./, ''))
    const file = fileName.replace(/^\d+\./, '').replace(/\.mdx$/, '')
    const slug = toKebab(file)

    groups[section] ??= []
    groups[section].push({
      href: `/${section}/${slug}`,
      source,
      slug,
      title: toTitle(file),
      section,
      sectionTitle: toTitle(section)
    })

    return groups
  }, {})
).map(([path, children]) => ({
  path: `/${path}`,
  title: children[0].sectionTitle,
  children: children.sort((a, b) => a.source.localeCompare(b.source))
}))

export const PAGES: DocPage[] = ROUTES.flatMap(route => route.children)

export function getPage(href: string): DocPage | undefined {
  return PAGES.find(page => page.href === href)
}

export function getPager(page: DocPage): {
  previous: DocPage | null
  next: DocPage | null
} {
  const index = PAGES.findIndex(item => item.href === page.href)

  return {
    previous: index > 0 ? PAGES[index - 1] : null,
    next: index < PAGES.length - 1 ? PAGES[index + 1] : null
  }
}

export const DEFAULT_PAGE = '/getting-started/introduction'
