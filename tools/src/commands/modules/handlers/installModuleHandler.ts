import { log } from '@clack/prompts'
import chalk from 'chalk'
import fs from 'fs'

import {
  resolveModuleSchemaFile,
  syncModuleSchema
} from '@/commands/db/functions/schema'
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
 * 5. Builds module client bundles for federation (both modes)
 * 6. Pushes the database schema if a schema exists
 * 7. Removes source (unless --dev) and records the lockfile entry
 */
export async function installModuleHandler(
  moduleNames: string[],
  options?: InstallOptions
): Promise<void> {
  const isDevMode = options?.dev ?? false

  for (const moduleName of moduleNames) {
    if (!/^[a-z0-9-_]+--[a-z0-9-_]+$/i.test(moduleName)) {
      log.error(
        `Invalid module id: ${chalk.blue(moduleName)}. Pass the package id (e.g. lifeforge--calendar).`
      )
      continue
    }

    const { fullName, shortName, targetDir } = normalizePackage(moduleName)

    if (fs.existsSync(targetDir)) {
      log.error(`Module already exists at modules/${shortName}`)
      continue
    }

    const entry = await resolveEntry('modules', shortName)

    if (!entry) {
      log.error(`Module ${chalk.blue(shortName)} was not found in the registry`)
      continue
    }

    const version = entry.latest
    const commitSha = entry.versions[version]

    if (!commitSha) {
      log.error(
        `Registry has no release commit for ${chalk.blue(shortName)}@${version}`
      )
      continue
    }

    verifyLocked('modules', shortName, version, commitSha)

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
      continue
    }

    // Build module client bundles for federation (both modes)
    await buildModuleHandler(shortName)

    await buildModuleHandler(shortName, { docker: true, buildServer: false })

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
}
