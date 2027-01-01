import chalk from 'chalk'
import type { Request } from 'express'

import { CORE_LOGGER } from '@/core/functions/logging'

export const CORS_ALLOWED_ORIGINS =
  process.env.CORS_ALLOWED_ORIGINS?.split(',').filter(Boolean) || []

if (!CORS_ALLOWED_ORIGINS.length) {
  CORE_LOGGER.warn('No CORS allowed origins detected.')
} else {
  CORE_LOGGER.info(
    `Detected ${chalk.green(CORS_ALLOWED_ORIGINS.length)} CORS allowed origins`
  )
}

export function resolveOrigin(req: Request): string | null {
  const { origin } = req.headers

  if (origin && CORS_ALLOWED_ORIGINS.includes(origin)) return origin

  return null
}
