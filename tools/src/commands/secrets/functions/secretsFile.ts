import dotenv from 'dotenv'
import crypto from 'node:crypto'
import fs from 'node:fs'

import executeCommand from '@/utils/commands'

import { SECRETS_PATH, getAgeKeyFile } from '../constants'

export interface SecretsSkeletonOptions {
  /** Include the S3 credentials required by the S3 storage provider. */
  includeS3: boolean
}

/**
 * Decrypts env/secrets.enc.env with SOPS and parses it into a plain object.
 * Throws an actionable error when SOPS or the age identity is missing.
 */
export function readSecrets(): Record<string, string> {
  let decrypted: string

  try {
    decrypted = executeCommand(
      'sops',
      {
        exitOnError: false,
        stdio: ['ignore', 'pipe', 'pipe'],
        env: { ...process.env, SOPS_AGE_KEY_FILE: getAgeKeyFile() }
      },
      [
        '--decrypt',
        '--input-type',
        'dotenv',
        '--output-type',
        'dotenv',
        SECRETS_PATH
      ]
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

/**
 * Builds the initial plaintext for env/secrets.enc.env. Opaque signing keys are
 * generated automatically; instance-specific values are left empty so
 * `secrets hydrate` refuses to run until they are filled in.
 */
export function buildSecretsSkeleton({
  includeS3
}: SecretsSkeletonOptions): string {
  const lines = [
    '# LifeForge secrets - encrypted with SOPS + age.',
    '# Fill in every required value, then run: pnpm forge secrets hydrate',
    '',
    "DATABASE_URL=''",
    `MASTER_KEY='${crypto.randomBytes(32).toString('hex')}'`,
    `JWT_SIGNING_KEY='${crypto.randomBytes(32).toString('hex')}'`,
    '',
    '# Comma-separated client origins allowed to call the API.',
    "CORS_ALLOWED_ORIGINS='http://localhost:5173'"
  ]

  if (includeS3) {
    lines.push(
      '',
      '# Required while FILE_STORAGE_PROVIDER=s3 in env/.env.example.',
      "FILE_STORAGE_S3_ACCESS_KEY=''",
      "FILE_STORAGE_S3_SECRET_KEY=''",
      '',
      '# Only needed for S3-compatible providers other than AWS.',
      "FILE_STORAGE_S3_ENDPOINT=''"
    )
  }

  return `${lines.join('\n')}\n`
}

/**
 * Encrypts a plaintext dotenv document with SOPS for the given age recipient
 * and writes it to env/secrets.enc.env (mode 600). The plaintext temp file is
 * always removed, including when encryption fails.
 */
export function encryptSecretsFile(publicKey: string, plaintext: string): void {
  const plaintextPath = `${SECRETS_PATH}.${process.pid}.plain.tmp`
  const outputPath = `${SECRETS_PATH}.${process.pid}.tmp`

  try {
    fs.writeFileSync(plaintextPath, plaintext, { mode: 0o600 })
    fs.chmodSync(plaintextPath, 0o600)

    let encrypted: string

    try {
      encrypted = executeCommand(
        'sops',
        {
          exitOnError: false,
          env: { ...process.env, SOPS_AGE_KEY_FILE: getAgeKeyFile() }
        },
        [
          '--encrypt',
          '--age',
          publicKey,
          '--input-type',
          'dotenv',
          '--output-type',
          'dotenv',
          plaintextPath
        ]
      )
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
        throw new Error('sops is not installed. Run: brew install sops age', {
          cause: error
        })
      }

      throw error
    }

    fs.writeFileSync(outputPath, encrypted, { mode: 0o600 })
    fs.chmodSync(outputPath, 0o600)
    fs.renameSync(outputPath, SECRETS_PATH)
  } finally {
    fs.rmSync(plaintextPath, { force: true })
    fs.rmSync(outputPath, { force: true })
  }
}
