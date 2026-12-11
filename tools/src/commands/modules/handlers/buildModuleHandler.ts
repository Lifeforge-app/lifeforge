import { log } from '@clack/prompts'
import chalk from 'chalk'
import fs from 'fs'
import path from 'path'

import executeCommand from '@/utils/commands'
import { withSpinner } from '@/utils/spinner'

import listModules, {
  type ModuleBasicInfo,
  resolveModule
} from '../functions/listModules'

export interface BuildFailure {
  id: string
  stage: 'client' | 'server'
}

/**
 * Builds module client and server bundles.
 *
 * For each module:
 * - If client/vite.config.ts exists: Runs `pnpm run build:client`
 * - If server/index.ts exists: Runs `pnpm run build:server`
 *
 * A missing `VITE_API_HOST` is reported as a failure rather than a skip,
 * because the API only serves `client/dist`, so a skipped build produces a
 * module that can never load.
 *
 * @param moduleName - Optional module id to build (builds all if omitted)
 */
export async function buildModuleHandler(
  moduleName?: string
): Promise<true | BuildFailure[]> {
  let targets: ModuleBasicInfo[]

  const failures: BuildFailure[] = []

  if (moduleName) {
    const mod = resolveModule(moduleName)

    if (!mod) {
      log.error(`Module ${chalk.blue(moduleName)} is not installed`)

      return [{ id: moduleName, stage: 'client' }]
    }

    targets = [mod]
  } else {
    targets = Object.values(listModules())
  }

  for (const { id: shortName, dir: targetDir } of targets) {
    // Check if module folder exists
    if (!fs.existsSync(targetDir)) {
      log.error(`Module ${chalk.blue(shortName)} not found at ${targetDir}`)

      failures.push({ id: shortName, stage: 'client' })

      continue
    }

    const viteConfigPath = path.join(targetDir, 'client', 'vite.config.ts')

    const serverIndexPath = path.join(targetDir, 'server', 'index.ts')

    const hasClient = fs.existsSync(viteConfigPath)

    const hasServer = fs.existsSync(serverIndexPath)

    if (!hasClient && !hasServer) {
      log.step(`Skipped ${chalk.blue(shortName)}: no client or server build`)

      continue
    }

    // Build client
    if (hasClient) {
      if (!process.env.VITE_API_HOST) {
        log.error(
          `${chalk.blue(shortName)} cannot be built for the client: VITE_API_HOST is not set. Run "pnpm forge secrets hydrate" first.`
        )

        failures.push({ id: shortName, stage: 'client' })
      } else {
        try {
          await withSpinner(
            `Building ${chalk.blue(shortName)} client...`,
            () =>
              executeCommand(
                'pnpm',
                { cwd: targetDir },
                ['run', 'build:client']
              ),
            {
              success: `Built ${chalk.blue(shortName)} client`,
              fail: `Failed to build ${chalk.blue(shortName)} client`
            }
          )

          const remoteEntryPath = path.join(
            targetDir,
            'client',
            'dist',
            'remoteEntry.js'
          )

          if (!fs.existsSync(remoteEntryPath)) {
            log.error(
              `${chalk.blue(shortName)} built, but client/dist/remoteEntry.js is missing.`
            )

            failures.push({ id: shortName, stage: 'client' })
          }
        } catch {
          failures.push({ id: shortName, stage: 'client' })
        }
      }
    }

    // Build server
    if (hasServer) {
      try {
        await withSpinner(
          `Building ${chalk.blue(shortName)} server...`,
          () =>
            executeCommand('pnpm', { cwd: targetDir }, ['run', 'build:server']),
          {
            success: `Built ${chalk.blue(shortName)} server`,
            fail: `Failed to build ${chalk.blue(shortName)} server`
          }
        )
      } catch {
        failures.push({ id: shortName, stage: 'server' })
      }
    }
  }

  if (failures.length > 0) {
    log.error(
      `Failed to build ${failures.length} bundle${failures.length > 1 ? 's' : ''}: ${failures
        .map(failure => chalk.blue(`${failure.id} (${failure.stage})`))
        .join(', ')}`
    )

    return failures
  }

  return true
}
