import fs from 'node:fs'

import { ENV_OUTPUT_PATH } from '../constants'

/**
 * Writes env/.env.local atomically with mode 600 so a failed hydrate never
 * leaves a partially written or world-readable secrets file behind.
 */
export function writeEnvFile(content: string): void {
  const tmpPath = `${ENV_OUTPUT_PATH}.${process.pid}.tmp`

  fs.writeFileSync(tmpPath, content, { mode: 0o600 })
  fs.chmodSync(tmpPath, 0o600)
  fs.renameSync(tmpPath, ENV_OUTPUT_PATH)
}
