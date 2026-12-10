import type { APIRoute } from 'astro'

import { getPageDescription } from '@/lib/content'
import { PAGES, ROUTES } from '@/lib/routes'

export const GET: APIRoute = () => {
  const site = 'https://docs.lifeforge.dev'

  const lines = [
    '# LifeForge Docs',
    '',
    '> Documentation for LifeForge, a self-hosted, open source, all-in-one personal management system built with TypeScript, React, PostgreSQL, and a modular architecture.',
    '',
    `Index of all ${PAGES.length} pages, with a short description of each.`,
    ''
  ]

  for (const section of ROUTES) {
    lines.push(`## ${section.title}`, '')

    for (const page of section.children) {
      const description = getPageDescription(page.source)

      lines.push(
        `- [${page.title}](${site}${page.href})${description ? `: ${description}` : ''}`
      )
    }

    lines.push('')
  }

  return new Response(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8'
    }
  })
}
