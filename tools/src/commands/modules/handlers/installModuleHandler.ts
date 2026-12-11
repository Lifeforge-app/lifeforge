import { log } from '@clack/prompts'
import chalk from 'chalk'
import fs from 'fs'

import {
  resolveModuleSchemaFile,
  syncModuleSchema
} from '@/commands/db/functions/schema'
import { installDeps } from '@/utils/commands'
import initGitRepository from '@/utils/initGitRepository'
import { installFromGithub } from '@/utils/installSource'
import { setLocked, verifyLocked } from '@/utils/moduleLock'
import normalizePackage from '@/utils/normalizePackage'
import { resolveEntry } from '@/utils/registryIndex'
import { failSpinner, startSpinner, stopSpinner } from '@/utils/spinner'

import cleanModuleSource from '../functions/cleanModuleSource'
import { buildModuleHandler } from './buildModuleHandler'

interface InstallOptions {
  dev?: boolean
}

/**
 * Installs one or more modules from the LifeForge registry (a GitHub-hosted index).
 *
 * Each module is installed and finalized independently, in order, so one
 * failure never leaves the remaining modules half-installed. For each module:
 * 1. Validates it doesn't already exist locally
 * 2. Resolves it in the registry index
 * 3. Downloads the GitHub archive at the pinned release commit
 * 4. Verifies identity, links it, and (optionally) initializes git
 * 5. Builds the module bundles
 * 6. Pushes the database schema if a schema exists
 * 7. Removes source (unless --dev) and records the lockfile entry
 *
 * A module whose build fails is removed from disk so a broken install cannot be
 * mistaken for a working one. In `--dev` mode the source is kept for debugging,
 * but the module is still not locked.
 */
export async function installModuleHandler(
  moduleNames: string[],
  options?: InstallOptions
): Promise<void> {
  const isDevMode = options?.dev ?? false

  const failedModules: string[] = []

  for (const moduleName of moduleNames) {
    if (!/^[a-z0-9-_]+--[a-z0-9-_]+$/i.test(moduleName)) {
      log.error(
        `Invalid module id: ${chalk.blue(moduleName)}. Pass the package id (e.g. lifeforge--calendar).`
      )

      failedModules.push(moduleName)
      continue
    }

    const { fullName, shortName, targetDir } = normalizePackage(moduleName)

    if (fs.existsSync(targetDir)) {
      log.error(`Module already exists at modules/${shortName}`)

      failedModules.push(shortName)
      continue
    }

    const entry = await resolveEntry('modules', shortName)

    if (!entry) {
      log.error(`Module ${chalk.blue(shortName)} was not found in the registry`)

      failedModules.push(shortName)
      continue
    }

    const version = entry.latest
    const commitSha = entry.versions[version]

    if (!commitSha) {
      log.error(
        `Registry has no release commit for ${chalk.blue(shortName)}@${version}`
      )

      failedModules.push(shortName)
      continue
    }

    if (!verifyLocked('modules', shortName, version, commitSha)) {
      failedModules.push(shortName)
      continue
    }

    startSpinner(`Installing ${chalk.blue(fullName)} v${version}...`)

    try {
      await installFromGithub({
        id: shortName,
        entry,
        targetDir,
        version
      })

      if (isDevMode) {
        initGitRepository(targetDir)
      }

      stopSpinner(`Installed ${chalk.blue(fullName)} v${version}`)
    } catch {
      failSpinner(`Failed to install ${chalk.blue(fullName)}`)

      failedModules.push(shortName)
      continue
    }

    // Build module bundles before touching the database or the lockfile
    const build = await buildModuleHandler(shortName)

    if (build !== true) {
      log.error(
        `${chalk.blue(shortName)} was installed but failed to build, so it was not locked.`
      )

      if (isDevMode) {
        log.step(
          `Source kept at modules/${shortName} because --dev was passed. Investigate the build failure and fix it, publishing the fix if you maintain the module. Only remove the directory before retrying if you cannot.`
        )
      } else {
        fs.rmSync(targetDir, { recursive: true, force: true })

        try {
          installDeps()
        } catch {
          log.error('Failed to reinstall dependencies after cleanup')
        }

        log.step(`Removed modules/${shortName} so the failed install can be retried.`)
      }

      failedModules.push(shortName)
      continue
    }

    // Sync the database schema for the module (only its own objects)
    if (resolveModuleSchemaFile(targetDir)) {
      startSpinner(`Syncing database schema for ${chalk.blue(shortName)}...`)

      try {
        await syncModuleSchema(targetDir)
        stopSpinner(`Synced database schema for ${chalk.blue(shortName)}`)
      } catch {
        failSpinner(
          `Could not sync the database schema for ${shortName} automatically.`
        )
        log.warn(
          `The module still works without its tables. Run "pnpm forge db push" once the database is reachable.`
        )
      }
    }

    // Clean source code if not in dev mode
    if (!isDevMode) {
      cleanModuleSource(targetDir)

      log.step(
        `Source code removed for ${chalk.blue(shortName)}. Only built bundles retained.`
      )
    }

    setLocked('modules', shortName, { repo: entry.repo, version, commitSha })
  }

  if (failedModules.length > 0) {
    log.error(
      `Finished with ${failedModules.length} failed module${failedModules.length > 1 ? 's' : ''}: ${failedModules.map(name => chalk.blue(name)).join(', ')}`
    )

    process.exitCode = 1
  }
}
