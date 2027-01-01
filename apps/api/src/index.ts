import chalk from 'chalk'
import { program } from 'commander'
import dotenv from 'dotenv'
import type { Express } from 'express'
import { createServer } from 'node:http'
import path from 'node:path'

import { sweepStagingDir } from '@lifeforge/file-storage/server'
import { traceRouteStack } from '@lifeforge/server-utils'

import { PORT, ROOT_DIR } from '@/core/constants'
import ensureCredentials from '@/core/functions/initialization/ensureCredentials'
import { LocaleService } from '@/core/functions/initialization/localeService'
import {
  CORE_LOGGER,
  LOG_LEVELS,
  type LogLevel,
  createServiceLogger
} from '@/core/functions/logging'

dotenv.config({
  path: path.join(ROOT_DIR, 'env/.env.local'),
  quiet: true
})

// Parse CLI arguments
program
  .name('lifeforge-server')
  .description('LifeForge API Server')
  .option(
    '-l, --log-level <level>',
    `Set log level (${LOG_LEVELS.join(', ')})`,
    'info'
  )
  .parse()

const OPTS = program.opts<{ logLevel: string }>()

if (OPTS.logLevel) {
  const level = OPTS.logLevel.toLowerCase()

  if (LOG_LEVELS.includes(level as LogLevel)) {
    CORE_LOGGER.setLevel(level as LogLevel)
  } else {
    console.error(
      `Invalid log level: ${OPTS.logLevel}. Valid levels: ${LOG_LEVELS.join(', ')}`
    )
    process.exit(1)
  }
}

function startServer(
  server: ReturnType<typeof createServer>,
  app: Express
): void {
  server.listen(PORT, () => {
    const routes = traceRouteStack(app._router.stack)

    createServiceLogger('Route Loader').info(
      `Registered routes: ${chalk.green(routes.length)}`
    )
    createServiceLogger('Route Loader').info(
      `REST API server running on port ${chalk.green(PORT)}`
    )
  })
}

async function main(): Promise<void> {
  // Validate configuration before importing the app: route modules read
  // required environment variables (JWT secret, database URL) at load time.
  ensureCredentials()

  createServiceLogger('Database').info(`DB initialization successful`)

  await sweepStagingDir()

  // Import the app after loading env so module-level env reads (e.g. JWT secret)
  // are populated regardless of how the server is spawned.
  const { default: app } = await import('./core/app')

  // Import the socket server here as well, so modules that read environment
  // variables at load time (CORS origins, JWT secret) see the loaded config.
  const { default: createSocketServer } =
    await import('@/core/functions/socketio/createSocketServer')

  LocaleService.validateAndLoad()

  const server = createSocketServer(app)

  startServer(server, app)

  // Routes are already loaded via `./core/app`; start watching for module and
  // core locale changes.
  const { startWatchers } = await import('./core/routes')

  startWatchers()
}

main().catch((error: unknown) => {
  CORE_LOGGER.error(error instanceof Error ? error.message : String(error))

  process.exit(1)
})
