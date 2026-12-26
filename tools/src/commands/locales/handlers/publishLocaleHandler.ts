import { log } from '@clack/prompts'
import chalk from 'chalk'

import bumpPackageVersion, {
  revertPackageVersion
} from '@/utils/bumpPackageVersion'
import executeCommand from '@/utils/commands'
import { getRepoSlug, updateRegistryIndex } from '@/utils/github'
import { assertKebabRepo } from '@/utils/kebab'
import { failSpinner, startSpinner, stopSpinner } from '@/utils/spinner'

import { resolveLocale } from '../functions/listLocales'
import validateLocalesAuthor from '../functions/validateLocalesAuthor'
import { validateLocaleStructureHandler } from './validateLocaleStructure'

/**
 * Publishes a language pack: bumps the version, commits + tags it in the
 * locale's Git repo, pushes, and records the release commit in the index.
 */
export async function publishLocaleHandler(langCode: string): Promise<void> {
  const mod = resolveLocale(langCode)

  if (!mod) {
    log.error(`Locale "${langCode}" not found in locales/`)

    process.exit(1)
  }

  const { id: shortName, dir: targetDir } = mod

  log.step('Validating locale structure...')
  validateLocaleStructureHandler(langCode)

  await validateLocalesAuthor(targetDir)

  const { oldVersion, newVersion } = bumpPackageVersion(targetDir)

  log.step(
    `Bumped version: ${chalk.blue(oldVersion)} → ${chalk.blue(newVersion)}`
  )

  startSpinner(`Publishing ${chalk.blue(shortName)}...`)

  try {
    executeCommand('git', { cwd: targetDir }, ['add', 'package.json'])
    executeCommand('git', { cwd: targetDir }, [
      'commit',
      '-m',
      `chore: release v${newVersion}`
    ])
    executeCommand('git', { cwd: targetDir }, ['tag', `v${newVersion}`])
    executeCommand('git', { cwd: targetDir }, ['push'])
    executeCommand('git', { cwd: targetDir }, ['push', '--tags'])

    const repo = getRepoSlug(targetDir)

    assertKebabRepo(repo)

    const commitSha = executeCommand(
      'git',
      { cwd: targetDir, exitOnError: false },
      ['rev-parse', `v${newVersion}`]
    )

    updateRegistryIndex('locales', {
      id: shortName,
      repo,
      version: newVersion,
      commitSha
    })

    stopSpinner(`Published ${chalk.blue(shortName)}`)
  } catch {
    revertPackageVersion(targetDir, oldVersion)

    failSpinner(`Failed to publish ${chalk.blue(shortName)}`)
    process.exit(1)
  }
}
