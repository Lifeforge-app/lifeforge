import os from 'node:os'
import path from 'node:path'

import { ROOT_DIR } from '@/utils/constants'

export const TEMPLATE_PATH = path.join(ROOT_DIR, 'env/.env.example')

export const SECRETS_PATH = path.join(ROOT_DIR, 'env/secrets.enc.env')

export const ENV_OUTPUT_PATH = path.join(ROOT_DIR, 'env/.env.local')

export const CORE_SECRET_KEYS = [
  'DATABASE_URL',
  'MASTER_KEY',
  'JWT_SIGNING_KEY'
] as const

export const S3_SECRET_KEYS = [
  'FILE_STORAGE_S3_ACCESS_KEY',
  'FILE_STORAGE_S3_SECRET_KEY'
] as const

/**
 * SOPS no longer discovers the age identity implicitly, so the CLI always
 * points it at the conventional location unless the user overrides it.
 */
export function getAgeKeyFile(): string {
  return (
    process.env.SOPS_AGE_KEY_FILE ??
    path.join(os.homedir(), '.config/sops/age/keys.txt')
  )
}
