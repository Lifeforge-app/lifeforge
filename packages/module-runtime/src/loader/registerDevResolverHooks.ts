import { registerHooks } from 'node:module'

import { loaderLogger } from './logger'

function getModuleVersion(parentURL?: string): string | null {
  if (!parentURL) {
    return null
  }

  try {
    const url = new URL(parentURL)

    if (
      !url.pathname.includes('/modules/') ||
      !url.pathname.includes('/server/')
    ) {
      return null
    }

    return url.searchParams.get('v')
  } catch {
    return null
  }
}

function isLocalImport(specifier: string): boolean {
  return (
    specifier.startsWith('./') ||
    specifier.startsWith('../') ||
    specifier.startsWith('/')
  )
}

/**
 * Registers module resolution hooks:
 * - Development: resolves `@/` aliases relative to the module's `server/` dir.
 * - Production: propagates the entry file's `?v=<mtime>` cache-busting query to
 *   relative imports so rebuilt shared chunks (such as `schema.js`) are reloaded
 *   alongside the entry instead of being served from Node's module cache.
 */
export default function registerDevResolverHooks(): void {
  try {
    registerHooks({
      resolve: (specifier, context, nextResolve) => {
        let target = specifier

        if (specifier.startsWith('@/')) {
          const parentURL = context.parentURL

          if (parentURL) {
            const match = parentURL.match(/(.*\/modules\/[^/]+\/server)\//)

            if (match) {
              const serverRoot = match[1]
              const relativePath = specifier.slice(2)
              target = new URL(relativePath, serverRoot + '/').href
            }
          }
        }

        const result = nextResolve(target, context)

        if (!isLocalImport(specifier)) {
          return result
        }

        const version = getModuleVersion(context.parentURL)

        if (!version) {
          return result
        }

        try {
          const resolved = new URL(result.url)

          if (!resolved.searchParams.has('v')) {
            resolved.searchParams.set('v', version)

            return { ...result, url: resolved.href }
          }
        } catch {
          // Leave non-file URL resolutions untouched.
        }

        return result
      }
    })
  } catch (e) {
    loaderLogger.error(
      `Failed to register custom path alias resolver hooks: ${e}`
    )
  }
}
