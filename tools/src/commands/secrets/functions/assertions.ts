import { log } from '@clack/prompts'
import fs from 'node:fs'

import executeCommand from '@/utils/commands'

import { SECRETS_PATH } from '../constants'

const REQUIRED_COMMANDS = ['sops', 'age', 'age-keygen'] as const

function isCommandAvailable(command: string): boolean {
  try {
    executeCommand(command, { stdio: 'ignore', exitOnError: false }, [
      '--version'
    ])

    return true
  } catch {
    return false
  }
}

/**
 * Fails fast, before any secrets operation, when SOPS or age is missing.
 * Every subcommand either shells out to one of them or reads the age identity,
 * so a missing binary always produces a clearer error up front.
 */
export function assertSecretsToolsAvailable(): void {
  const missing = REQUIRED_COMMANDS.filter(
    command => !isCommandAvailable(command)
  )

  if (missing.length > 0) {
    log.error(
      `Missing required command${missing.length > 1 ? 's' : ''}: ${missing.join(', ')}. Install them with: brew install sops age`
    )

    process.exit(1)
  }
}

/**
 * Fails with an actionable message when the encrypted secrets file has not
 * been created yet, instead of letting SOPS fail with a cryptic error.
 */
export function assertSecretsFileExists(): void {
  if (fs.existsSync(SECRETS_PATH)) {
    return
  }

  log.error(
    'env/secrets.enc.env does not exist. Run `pnpm forge secrets init` to create it first.'
  )

  process.exit(1)
}
