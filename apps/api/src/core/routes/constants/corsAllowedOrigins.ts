import chalk from 'chalk'
import type { Request } from 'express'

import { coreLogger } from '@/core/functions/logging'

export const CORS_ALLOWED_ORIGINS =
  process.env.CORS_ALLOWED_ORIGINS?.split(',').filter(Boolean) || []

if (!CORS_ALLOWED_ORIGINS.length) {
  coreLogger.warn('No CORS allowed origins detected.')
} else {
  coreLogger.info(
    `Detected ${chalk.green(CORS_ALLOWED_ORIGINS.length)} CORS allowed origins`
  )
}

export function resolveOrigin(req: Request): string | null {
  const { origin } = req.headers

  if (origin && CORS_ALLOWED_ORIGINS.includes(origin)) return origin

  return null
}
