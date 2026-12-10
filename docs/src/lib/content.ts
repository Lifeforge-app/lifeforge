const rawModules = import.meta.glob('../contents/*/*.mdx', {
  query: '?raw',
  import: 'default',
  eager: true
})

const mdxModules: Record<string, { frontmatter?: { description?: string } }> =
  import.meta.glob('../contents/*/*.mdx', {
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

/** The authored `description` frontmatter. Pages must declare one. */
export function getPageDescription(source: string): string {
  const description = mdxModules[source]?.frontmatter?.description?.trim()

  if (!description) {
    throw new Error(
      `[docs] ${source} has no \`description\` in its frontmatter. ` +
        'Every docs page must declare one; there is no fallback.'
    )
  }

  return description
}
