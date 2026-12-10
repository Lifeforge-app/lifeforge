import { log } from '@clack/prompts'
import dotenv from 'dotenv'
import fs from 'node:fs'

import { failSpinner, startSpinner, stopSpinner } from '@/utils/spinner'

import { TEMPLATE_PATH } from '../constants'
import { assertSecretsFileExists } from '../functions/assertions'
import {
  buildEnvFile,
  validateSecrets,
  writeEnvFile
} from '../functions/envFile'
import { readSecrets } from '../functions/secretsFile'

export async function hydrateSecretsHandler(): Promise<void> {
  assertSecretsFileExists()

  startSpinner('Hydrating env/.env.local...')

  try {
    const secrets = readSecrets()

    const template = fs.readFileSync(TEMPLATE_PATH, 'utf8')

    validateSecrets(secrets, dotenv.parse(template))

    writeEnvFile(buildEnvFile(template, secrets))

    stopSpinner('Wrote env/.env.local (mode 600)')

    log.info(
      `Merged env/.env.example + env/secrets.enc.env (${Object.keys(secrets).length} secrets)`
    )
  } catch (error) {
    failSpinner(`Failed to hydrate env/.env.local: ${(error as Error).message}`)

    process.exit(1)
  }
}
