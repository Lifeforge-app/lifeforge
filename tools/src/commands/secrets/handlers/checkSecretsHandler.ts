import dotenv from 'dotenv'
import fs from 'node:fs'

import { failSpinner, startSpinner, stopSpinner } from '@/utils/spinner'

import { ENV_OUTPUT_PATH, TEMPLATE_PATH } from '../constants'
import { validateSecrets } from '../functions/buildEnvFile'
import { readSecrets } from '../functions/readSecrets'

export async function checkSecretsHandler(): Promise<void> {
  startSpinner('Checking secrets...')

  try {
    const secrets = readSecrets()

    validateSecrets(secrets)

    const template = dotenv.parse(fs.readFileSync(TEMPLATE_PATH, 'utf8'))
    const leaked = Object.keys(secrets).filter(key => key in template)

    if (leaked.length > 0) {
      throw new Error(
        `Secrets must not appear in env/.env.example: ${leaked.join(', ')}`
      )
    }

    if (fs.existsSync(ENV_OUTPUT_PATH)) {
      const current = dotenv.parse(fs.readFileSync(ENV_OUTPUT_PATH, 'utf8'))
      const expected = { ...template, ...secrets }

      const drift = Object.keys(expected).filter(
        key => current[key] !== expected[key]
      )
      const unexpected = Object.keys(current).filter(key => !(key in expected))

      if (drift.length > 0 || unexpected.length > 0) {
        const details = [
          drift.length > 0 ? `changed/missing: ${drift.join(', ')}` : '',
          unexpected.length > 0 ? `unexpected: ${unexpected.join(', ')}` : ''
        ]
          .filter(Boolean)
          .join('; ')

        throw new Error(
          `env/.env.local is out of date (${details}). ` +
            'Run: pnpm forge secrets hydrate'
        )
      }
    }

    stopSpinner('env/secrets.enc.env is valid and env/.env.local is in sync')
  } catch (error) {
    failSpinner(`Secrets check failed: ${(error as Error).message}`)

    process.exit(1)
  }
}
