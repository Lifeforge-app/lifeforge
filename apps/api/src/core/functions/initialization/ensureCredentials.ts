import chalk from 'chalk'
import dotenv from 'dotenv'
import path from 'path'

import { ROOT_DIR } from '@/core/constants'
import { CORE_LOGGER } from '@/core/functions/logging'

const REQUIRED_ENV_VARS = [
  'MASTER_KEY',
  'JWT_SIGNING_KEY',
  'DATABASE_URL'
] as const

export default function ensureCredentials(): void {
  dotenv.config({
    path: path.join(ROOT_DIR, 'env/.env.local'),
    quiet: true
  })

  const missing = REQUIRED_ENV_VARS.filter(key => !process.env[key]?.trim())

  if (missing.length > 0) {
    CORE_LOGGER.error(
      `Missing required environment variable${
        missing.length > 1 ? 's' : ''
      }: ${chalk.red(missing.join(', '))}`
    )
    CORE_LOGGER.error(
      'Run `pnpm forge secrets hydrate` to regenerate env/.env.local from your encrypted secrets.'
    )

    process.exit(1)
  }
}
