import { log } from '@clack/prompts'
import chalk from 'chalk'
import fs from 'fs'
import path from 'path'
import semver from 'semver'

import {
  resolveModuleSchemaFile,
  syncModuleSchema
} from '@/commands/db/functions/schema'
import { installDeps } from '@/utils/commands'
import initGitRepository from '@/utils/initGitRepository'
import { installFromGithub } from '@/utils/installSource'
import { setLocked, verifyLocked } from '@/utils/moduleLock'
import { resolveEntry } from '@/utils/registryIndex'
import { failSpinner, startSpinner, stopSpinner } from '@/utils/spinner'

import cleanModuleSource from '../functions/cleanModuleSource'
import listModules, {
  type ModuleBasicInfo,
  resolveModule
} from '../functions/listModules'
import { buildModuleHandler } from './buildModuleHandler'

/**
 * Whether a module still has its source on disk, which is what `--dev` keeps.
 * Presence of `.git` is not a reliable signal, since users can initialise a
 * repository themselves.
 */
function isDevModeModule(targetDir: string): boolean {
  return (
    fs.existsSync(path.join(targetDir, 'client', 'manifest.ts')) ||
    fs.existsSync(path.join(targetDir, 'server', 'index.ts'))
  )
}

/**
 * Restores a module from its backup after a failed upgrade and reinstalls
 * dependencies, so the previous working version keeps running.
 */
function restoreBackup(targetDir: string, backupPath: string): void {
  fs.rmSync(targetDir, { recursive: true, force: true })
  fs.renameSync(backupPath, targetDir)

  try {
    installDeps()
  } catch {
    log.error('Failed to reinstall dependencies after restoring the backup')
  }
}

/**
 * Upgrades a single module to its latest registry version.
 *
 * Everything happens as one transaction: download, build, schema sync and
 * cleanup. The backup is only discarded once all of it succeeded.
 *
 * @returns `'upgraded'` on success, `'skipped'` when there was nothing to do,
 * and `'failed'` when the upgrade was attempted but restored
 */
async function upgradeModule(
  mod: ModuleBasicInfo,
  currentVersion: string
): Promise<'upgraded' | 'skipped' | 'failed'> {
  const { id: shortName, dir: targetDir } = mod

  const entry = await resolveEntry('modules', shortName)

  if (!entry) {
    log.warn(`Could not find ${chalk.blue(shortName)} in the registry`)

    return 'skipped'
  }

  const latestVersion = entry.latest
  const commitSha = entry.versions[latestVersion]

  if (!commitSha) {
    log.warn(
      `Registry has no release commit for ${chalk.blue(shortName)}@${latestVersion}`
    )

    return 'skipped'
  }

  if (semver.eq(currentVersion, latestVersion)) {
    log.message(
      `  ${chalk.dim('•')} ${chalk.blue(shortName)} ${chalk.dim(`v${currentVersion} is up to date`)}`
    )

    return 'skipped'
  }

  if (!verifyLocked('modules', shortName, latestVersion, commitSha)) {
    return 'failed'
  }

  const isDevMode = isDevModeModule(targetDir)

  const backupPath = path.join(path.dirname(targetDir), `${shortName}.backup`)

  startSpinner(`Upgrading ${chalk.blue(shortName)}...`)

  try {
    if (fs.existsSync(backupPath)) {
      fs.rmSync(backupPath, { recursive: true, force: true })
    }

    fs.cpSync(targetDir, backupPath, { recursive: true })
    fs.rmSync(targetDir, { recursive: true, force: true })

    await installFromGithub({
      id: shortName,
      entry,
      targetDir,
      version: latestVersion
    })

    if (isDevMode) {
      initGitRepository(targetDir)
    }
  } catch {
    failSpinner(`Failed to upgrade ${chalk.blue(shortName)}.`)

    if (fs.existsSync(backupPath)) {
      restoreBackup(targetDir, backupPath)
    }

    return 'failed'
  }

  const build = await buildModuleHandler(shortName)

  if (build !== true) {
    failSpinner(`Failed to build ${chalk.blue(shortName)}.`)

    restoreBackup(targetDir, backupPath)

    log.warn(
      `Restored ${chalk.blue(shortName)} v${currentVersion} after the failed build.`
    )

    return 'failed'
  }

  if (resolveModuleSchemaFile(targetDir)) {
    startSpinner(`Syncing database schema for ${chalk.blue(shortName)}...`)

    try {
      await syncModuleSchema(targetDir)
      stopSpinner(`Synced database schema for ${chalk.blue(shortName)}`)
    } catch {
      failSpinner(
        `Could not sync the database schema for ${chalk.blue(shortName)}.`
      )

      restoreBackup(targetDir, backupPath)

      log.warn(
        `Restored ${chalk.blue(shortName)} v${currentVersion} after the failed schema sync.`
      )

      return 'failed'
    }
  }

  if (!isDevMode) {
    cleanModuleSource(targetDir)
  }

  fs.rmSync(backupPath, { recursive: true, force: true })

  setLocked('modules', shortName, {
    repo: entry.repo,
    version: latestVersion,
    commitSha
  })

  stopSpinner(
    `  ${chalk.green('↑')} ${chalk.blue(shortName)} ${chalk.dim(`${currentVersion} →`)} ${chalk.green(latestVersion)}`
  )

  return 'upgraded'
}

/**
 * Upgrades one or all installed modules to their latest versions.
 *
 * Each module is upgraded independently, so a failure on one restores only that
 * module and the rest continue.
 */
export async function upgradeModuleHandler(moduleName?: string): Promise<void> {
  const upgraded: string[] = []
  const failed: string[] = []

  if (moduleName) {
    const mod = resolveModule(moduleName)

    if (!mod) {
      log.error(`Module ${chalk.blue(moduleName)} is not installed`)
      process.exit(1)
    }

    const result = await upgradeModule(mod, mod.version)

    if (result === 'upgraded') {
      upgraded.push(mod.id)
    } else if (result === 'failed') {
      failed.push(mod.id)
    }
  } else {
    const modules = Object.values(listModules())

    log.message(
      `Checking ${chalk.blue(String(modules.length))} modules for updates...\n`
    )

    for (const mod of modules) {
      const result = await upgradeModule(mod, mod.version)

      if (result === 'upgraded') {
        upgraded.push(mod.id)
      } else if (result === 'failed') {
        failed.push(mod.id)
      }
    }
  }

  if (upgraded.length === 0) {
    if (!moduleName && failed.length === 0) {
      log.message('')
      log.success('All modules are up to date')
    }

    if (failed.length > 0) {
      log.error(
        `Finished with ${failed.length} failed module${failed.length > 1 ? 's' : ''}: ${failed.map(name => chalk.blue(name)).join(', ')}`
      )

      process.exitCode = 1
    }

    return
  }

  log.success(
    `Upgraded ${chalk.blue(String(upgraded.length))} module${upgraded.length > 1 ? 's' : ''}`
  )

  if (failed.length > 0) {
    log.error(
      `Finished with ${failed.length} failed module${failed.length > 1 ? 's' : ''}: ${failed.map(name => chalk.blue(name)).join(', ')}`
    )

    process.exitCode = 1
  }
}
