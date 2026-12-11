import { log } from '@clack/prompts'
import chalk from 'chalk'
import fs from 'fs'
import path from 'path'

import { purgeModuleSchema } from '@/commands/db/functions/schema'
import { installDeps } from '@/utils/commands'
import { ROOT_DIR } from '@/utils/constants'
import { confirmAction } from '@/utils/helpers'
import { removeLocked } from '@/utils/moduleLock'
import { withSpinner } from '@/utils/spinner'

import { resolveModule } from '../functions/listModules'

interface UninstallOptions {
  /** Skip the interactive confirmation, required for non-interactive shells. */
  yes?: boolean
  /** Drop the module's own tables and enums as well as its files. */
  purge?: boolean
}

/**
 * Uninstalls one or more modules.
 *
 * For each module:
 * 1. Resolves its directory by scanning `modules/`
 * 2. Optionally drops its schema objects (`--purge`)
 * 3. Removes the symlink from node_modules
 * 4. Removes the module directory from modules/
 * 5. Removes it from the lockfile
 *
 * After uninstallation:
 * - Runs pnpm install to clean up
 *
 * Data is only dropped when `--purge` is passed. A normal uninstall keeps the
 * tables so a reinstall finds its data again.
 */
export async function uninstallModuleHandler(
  moduleNames: string[],
  options?: UninstallOptions
): Promise<void> {
  const purge = options?.purge ?? false

  const targets: NonNullable<ReturnType<typeof resolveModule>>[] = []
  const failed: string[] = []

  for (const moduleName of moduleNames) {
    const mod = resolveModule(moduleName)

    if (!mod) {
      log.error(`Module ${chalk.blue(moduleName)} is not installed`)

      failed.push(moduleName)
      continue
    }

    targets.push(mod)
  }

  if (targets.length === 0) {
    process.exitCode = 1

    return
  }

  if (!options?.yes) {
    if (!process.stdout.isTTY) {
      log.error(
        'Refusing to uninstall in a non-interactive shell. Pass --yes to confirm.'
      )

      process.exitCode = 1

      return
    }

    const confirmed = await confirmAction(
      `Uninstall ${targets.map(mod => mod.id).join(', ')}${
        purge ? ' and drop their database tables' : ''
      }?`
    )

    if (!confirmed) {
      log.message('Cancelled.')

      return
    }
  }

  if (purge && process.stdout.isTTY && !options?.yes) {
    const confirmedPurge = await confirmAction(
      'This permanently deletes the module database tables and enums. Continue?'
    )

    if (!confirmedPurge) {
      log.message('Cancelled.')

      return
    }
  }

  for (const { id: shortName, dir: targetDir } of targets) {
    if (purge) {
      try {
        const dropped = await withSpinner(
          `Dropping schema for ${chalk.blue(shortName)}...`,
          () => purgeModuleSchema(targetDir),
          {
            success: `Dropped schema for ${chalk.blue(shortName)}`,
            fail: `Failed to drop schema for ${chalk.blue(shortName)}`
          }
        )

        if (dropped) {
          log.step(
            `Removed ${dropped.tables.length} table${dropped.tables.length === 1 ? '' : 's'} and ${dropped.enums.length} enum${dropped.enums.length === 1 ? '' : 's'}.`
          )
        }
      } catch {
        log.error(
          `Skipped ${chalk.blue(shortName)}: its schema could not be dropped, so its files were kept.`
        )

        failed.push(shortName)
        continue
      }
    }

    const fullName = `@lifeforge/${shortName}`

    const symlinkPath = path.join(ROOT_DIR, 'node_modules', fullName)

    try {
      await withSpinner(
        `Uninstalling ${chalk.blue(fullName)}...`,
        () => {
          fs.rmSync(symlinkPath, { recursive: true, force: true })
          fs.rmSync(targetDir, { recursive: true, force: true })

          removeLocked('modules', shortName)
        },
        {
          success: `Uninstalled ${chalk.blue(fullName)}`,
          fail: `Failed to uninstall ${chalk.blue(fullName)}`
        }
      )
    } catch {
      failed.push(shortName)
    }
  }

  if (failed.length > 0) {
    log.error(
      `Finished with ${failed.length} failed module${failed.length > 1 ? 's' : ''}: ${failed.map(name => chalk.blue(name)).join(', ')}`
    )

    process.exitCode = 1
  }

  try {
    await withSpinner('Installing dependencies...', () => installDeps(), {
      success: 'Dependencies installed',
      fail: 'Failed to install dependencies'
    })
  } catch {
    process.exitCode = 1
  }
}
