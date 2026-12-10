import { log } from '@clack/prompts'
import dotenv from 'dotenv'
import fs from 'node:fs'

import { confirmAction } from '@/utils/helpers'
import {
  failSpinner,
  startSpinner,
  stopSpinner,
  updateSpinner
} from '@/utils/spinner'

import { SECRETS_PATH, TEMPLATE_PATH } from '../constants'
import { ensureAgeIdentity } from '../functions/ageIdentity'
import {
  buildSecretsSkeleton,
  encryptSecretsFile
} from '../functions/secretsFile'

export interface InitSecretsOptions {
  force?: boolean
}

export async function initSecretsHandler(
  options: InitSecretsOptions
): Promise<void> {
  if (fs.existsSync(SECRETS_PATH)) {
    if (!options.force) {
      log.error(
        'env/secrets.enc.env already exists. Use `pnpm forge secrets edit` to change it, or pass --force to overwrite it.'
      )
      process.exit(1)
    }

    if (
      !(await confirmAction(
        'Overwrite env/secrets.enc.env? Any existing secrets will be lost.'
      ))
    ) {
      log.info('Cancelled.')

      return
    }
  }

  startSpinner('Preparing age identity...')

  try {
    const identity = ensureAgeIdentity()

    updateSpinner('Writing env/secrets.enc.env...')

    const template = dotenv.parse(fs.readFileSync(TEMPLATE_PATH, 'utf8'))

    encryptSecretsFile(
      identity.publicKey,
      buildSecretsSkeleton({
        includeS3: template.FILE_STORAGE_PROVIDER === 's3'
      })
    )

    stopSpinner('Wrote env/secrets.enc.env (mode 600)')

    log.info(
      identity.created
        ? `Generated a new age identity at ${identity.path}`
        : `Using the existing age identity at ${identity.path}`
    )

    log.info('Generated MASTER_KEY and JWT_SIGNING_KEY.')

    log.step('Next steps:')
    log.info(
      '1. pnpm forge secrets edit     # fill in DATABASE_URL and optional secrets'
    )
    log.info('2. pnpm forge secrets hydrate  # generate env/.env.local')
    log.info('3. pnpm forge secrets paper    # back up the age key')
  } catch (error) {
    failSpinner(`Failed to initialize secrets: ${(error as Error).message}`)

    process.exit(1)
  }
}
