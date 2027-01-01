import express from 'express'
import path from 'path'

import { createModuleRuntime } from '@lifeforge/module-runtime/loader'
import { type RouterInput, forgeRouter } from '@lifeforge/server-utils'

import { ROOT_DIR } from '@/core/constants'
import { watchCoreLocales } from '@/core/functions/initialization/watchCoreLocales'
import { registerRoutes } from '@/core/functions/routes/functions/forgeRouter'
import { clientError } from '@/core/functions/routes/utils/response'

import { initDrizzle } from '../drizzle'
import CORE_ROUTES from './core.routes'

const IS_PRODUCTION = process.env.NODE_ENV === 'production'

const ROUTER = express.Router()

// Serve module client bundles before the module API routes.
ROUTER.use('/modules/:moduleName/*', (req, res, next) => {
  const moduleName = req.params.moduleName

  // Strict whitelist check for moduleName to prevent traversal, spaces, or special characters
  const MODULE_NAME_REGEX = /^[A-Za-z0-9][A-Za-z0-9_-]*$/

  if (!MODULE_NAME_REGEX.test(moduleName)) {
    return next()
  }

  const filePath = (req.params as Record<string, string | undefined>)['0'] || ''

  // Block null byte injection in filePath
  if (filePath.includes('\0')) {
    return next()
  }

  const moduleDistPath = path.resolve(
    ROOT_DIR,
    'modules',
    moduleName,
    'client',
    'dist'
  )

  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin')

  // `remoteEntry.js` keeps the same URL across builds, and browsers - mobile
  // ones especially - readily serve the stored copy instead of revalidating
  // it. Never store it so a rebuilt module is picked up on the next load.
  if (filePath === 'remoteEntry.js') {
    res.setHeader('Cache-Control', 'no-store')
  }

  // Serve file securely using the root sandbox parameter
  res.sendFile(filePath, { root: moduleDistPath }, (err?: Error) => {
    // Only fall through when the file could not be sent. Calling next() after a
    // successful response (or a client abort mid-stream) would let later
    // handlers respond again and raise ERR_HTTP_HEADERS_SENT.
    if (err && !res.headersSent) {
      next()
    }
  })
})

const MODULE_RUNTIME = createModuleRuntime<RouterInput>({
  modulesDir: path.join(ROOT_DIR, 'modules'),
  isProduction: IS_PRODUCTION,
  outerRouter: ROUTER,
  buildRouter: appRoutes => {
    initDrizzle()

    return registerRoutes(
      forgeRouter({
        ...CORE_ROUTES,
        modules: appRoutes
      })
    )
  }
})

// Initial module load + drizzle init.
await MODULE_RUNTIME.reload()

ROUTER.get('*', (_, res) => {
  res.set('Cache-Control', 'no-store')

  return clientError({
    res,
    message: 'The requested endpoint does not exist',
    code: 404,
    moduleName: 'core'
  })
})

/**
 * Starts watching the modules and core locales directories, reloading on
 * changes.
 */
export function startWatchers(): void {
  MODULE_RUNTIME.watch()
  watchCoreLocales(() => MODULE_RUNTIME.reload())
}

export default ROUTER
