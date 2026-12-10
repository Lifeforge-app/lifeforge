const rawModules = import.meta.glob('../contents/*/*.mdx', {
  query: '?raw',
  import: 'default',
  eager: true
})

export interface DocSectionLink {
  id: string
  title: string
}

function stripMarkdown(value: string): string {
  return value
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[*_`>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

/** Extracts the `<section id>` blocks and their first heading as rightbar links. */
export function getSections(source: string): DocSectionLink[] {
  const raw = rawModules[source]

  if (!raw) return []

  const sections: DocSectionLink[] = []

  let pendingId: string | null = null

  for (const line of raw.split('\n')) {
    const sectionMatch = line.match(/<section\s+id="([^"]+)"/)

    if (sectionMatch) {
      pendingId = sectionMatch[1]
      continue
    }

    if (!pendingId) continue

    const headingMatch = line.match(/^(?:##|######)\s+(.+)$/)

    if (headingMatch) {
      sections.push({ id: pendingId, title: stripMarkdown(headingMatch[1]) })
      pendingId = null
    }
  }

  return sections
}

/** Derives a meta description from the first real paragraph of a page. */
export function getDescription(source: string): string {
  const raw = rawModules[source]

  if (!raw) return ''

  const withoutFrontmatter = raw
    .replace(/^---[\s\S]*?---\s*/, '')
    .replace(/<Alert[\s\S]*?<\/Alert>/g, '')

  const paragraphs = withoutFrontmatter
    .split('\n')
    .map(line => line.trim())
    .filter(
      line =>
        line &&
        !line.startsWith('import ') &&
        !line.startsWith('#') &&
        !line.startsWith('<') &&
        !line.startsWith('```') &&
        !line.startsWith('|')
    )

  const paragraph = paragraphs.find(line => line.length > 40)

  if (!paragraph) return ''

  const text = stripMarkdown(paragraph)

  return text.length > 160
    ? `${text.slice(0, 157).replace(/[.,;:\s]+$/, '')}…`
    : text
}
