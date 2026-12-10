import { log } from '@clack/prompts'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

import { failSpinner, startSpinner, stopSpinner } from '@/utils/spinner'

import { readAgeIdentity } from '../functions/readAgeIdentity'
import { renderRecoverySheet } from '../functions/renderRecoverySheet'

export interface PaperSecretsOptions {
  output?: string
  open?: boolean
}

export async function paperSecretsHandler(
  options: PaperSecretsOptions
): Promise<void> {
  startSpinner('Rendering recovery sheet...')

  try {
    const identity = readAgeIdentity()

    const outputPath = path.resolve(
      options.output ??
        path.join(os.homedir(), 'Documents', 'lifeforge-recovery-sheet.html')
    )

    const html = renderRecoverySheet({
      secretKey: identity.secretKey,
      fingerprint: identity.fingerprint,
      createdAt: new Date(),
      host: os.hostname()
    })

    fs.mkdirSync(path.dirname(outputPath), { recursive: true })
    fs.writeFileSync(outputPath, html, { mode: 0o600 })
    fs.chmodSync(outputPath, 0o600)

    stopSpinner(`Wrote ${outputPath}`)

    log.info(`Fingerprint: ${identity.fingerprint}`)
    log.warn(
      'The sheet contains the private key in plain text - delete it after printing.'
    )

    if (options.open) {
      try {
        execFileSync('open', [outputPath], { stdio: 'ignore' })
      } catch {
        log.info('Could not open the sheet automatically - open it manually.')
      }
    }
  } catch (error) {
    failSpinner(
      `Failed to render the recovery sheet: ${(error as Error).message}`
    )

    process.exit(1)
  }
}
