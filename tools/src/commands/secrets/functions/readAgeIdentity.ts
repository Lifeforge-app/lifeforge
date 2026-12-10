import crypto from 'node:crypto'
import fs from 'node:fs'

import { getAgeKeyFile } from '../constants'

const SECRET_KEY_PATTERN = /AGE-SECRET-KEY-[A-Z0-9-]+/

export interface AgeIdentity {
  /** The `AGE-SECRET-KEY-...` line, without the SOPS comment headers. */
  secretKey: string
  /** Short human-checkable digest of the secret key, e.g. `A1B2-C3D4-E5F6-7890`. */
  fingerprint: string
  /** Absolute path the identity was read from. */
  path: string
}

/**
 * Reads the age identity used by SOPS, so it can be moved to paper/offline
 * storage. Only the secret key line is kept - the public key is derivable and
 * the post-quantum recipient is thousands of characters long.
 */
export function readAgeIdentity(): AgeIdentity {
  const path = getAgeKeyFile()

  if (!fs.existsSync(path)) {
    throw new Error(`No age identity found at ${path}`)
  }

  const secretKey = fs.readFileSync(path, 'utf8').match(SECRET_KEY_PATTERN)?.[0]

  if (!secretKey) {
    throw new Error(`No AGE-SECRET-KEY line found in ${path}`)
  }

  const fingerprint = crypto
    .createHash('sha256')
    .update(secretKey)
    .digest('hex')
    .slice(0, 16)
    .toUpperCase()
    .match(/.{4}/g)!
    .join('-')

  return { secretKey, fingerprint, path }
}
