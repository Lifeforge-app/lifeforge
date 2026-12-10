import type { ComponentType, ReactNode } from 'react'

import { components as COMPONENTS } from './components/MdxComponents'

type MdxPageProps = { components: typeof COMPONENTS }

export interface DocRouteChild {
  path: string
  title: string
  element: ReactNode
}

export interface DocRoute {
  path: string
  title: string
  children: DocRouteChild[]
}

const modules = import.meta.glob(['./contents/*/*.mdx'])

/** Converts an authored file name such as `OAuth2Providers` into a URL slug. */
function toKebab(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[\s_]+/g, '-')
    .toLowerCase()
}

/** Converts an authored file name such as `OAuth2Providers` into a label. */
function toTitle(name: string): string {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/[-_]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

const sectionItems = Object.groupBy(Object.keys(modules), item =>
  toKebab(item.split('/')[2].replace(/^\d{2}\./, ''))
)

const ROUTES: DocRoute[] = []

const routePromises = Object.entries(sectionItems).map(
  async ([sectionPath, items]) => {
    if (!items) return null

    const importPromises = items.map(async path => {
      const importer = modules[path]

      if (!importer) throw new Error(`Module not found: ${path}`)

      const mod = (await importer()) as {
        default: ComponentType<MdxPageProps>
      }

      const fileName = path
        .split('/')
        .pop()!
        .replace(/^\d{2}\./, '')
        .replace(/\.mdx$/, '')

      return {
        path: toKebab(fileName),
        title: toTitle(fileName),
        Element: mod.default
      }
    })

    const awaitedRoutes = await Promise.all(importPromises)

    const route: DocRoute = {
      path: `/${sectionPath}`,
      title: toTitle(sectionPath),
      children: awaitedRoutes.map(({ path, title, Element }) => ({
        path,
        title,
        element: <Element components={COMPONENTS} />
      }))
    }

    return route
  }
)

await Promise.all(routePromises).then(resolvedRoutes => {
  ROUTES.push(
    ...resolvedRoutes.filter((route): route is DocRoute => route !== null)
  )
})

export default ROUTES
