import dotenv from 'dotenv'
import { execFileSync } from 'node:child_process'

import { SECRETS_PATH, getAgeKeyFile } from '../constants'

/**
 * Decrypts env/secrets.enc.env with SOPS and parses it into a plain object.
 * Throws an actionable error when SOPS or the age identity is missing.
 */
export function readSecrets(): Record<string, string> {
  let decrypted: string

  try {
    decrypted = execFileSync(
      'sops',
      [
        '--decrypt',
        '--input-type',
        'dotenv',
        '--output-type',
        'dotenv',
        SECRETS_PATH
      ],
      {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
        env: { ...process.env, SOPS_AGE_KEY_FILE: getAgeKeyFile() }
      }
    )
  } catch (error) {
    const stderr = String((error as { stderr?: string }).stderr ?? '').trim()

    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new Error('sops is not installed. Run: brew install sops age', {
        cause: error
      })
    }

    throw new Error(
      `Failed to decrypt env/secrets.enc.env. Make sure the age identity ` +
        `exists at ${getAgeKeyFile()} (or point SOPS_AGE_KEY_FILE at it).` +
        (stderr ? `\n${stderr}` : ''),
      { cause: error }
    )
  }

  return dotenv.parse(decrypted)
}
