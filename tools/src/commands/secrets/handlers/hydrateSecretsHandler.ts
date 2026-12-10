import { log } from '@clack/prompts'
import fs from 'node:fs'

import { failSpinner, startSpinner, stopSpinner } from '@/utils/spinner'

import { TEMPLATE_PATH } from '../constants'
import { buildEnvFile, validateSecrets } from '../functions/buildEnvFile'
import { readSecrets } from '../functions/readSecrets'
import { writeEnvFile } from '../functions/writeEnvFile'

export async function hydrateSecretsHandler(): Promise<void> {
  startSpinner('Hydrating env/.env.local...')

  try {
    const secrets = readSecrets()

    validateSecrets(secrets)

    writeEnvFile(buildEnvFile(fs.readFileSync(TEMPLATE_PATH, 'utf8'), secrets))

    stopSpinner('Wrote env/.env.local (mode 600)')

    log.info(
      `Merged env/.env.example + env/secrets.enc.env (${Object.keys(secrets).length} secrets)`
    )
  } catch (error) {
    failSpinner(`Failed to hydrate env/.env.local: ${(error as Error).message}`)

    process.exit(1)
  }
}
