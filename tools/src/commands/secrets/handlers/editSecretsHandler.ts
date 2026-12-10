import { log } from '@clack/prompts'

import executeCommand from '@/utils/commands'
import { ROOT_DIR } from '@/utils/constants'

import { SECRETS_PATH, getAgeKeyFile } from '../constants'
import { assertSecretsFileExists } from '../functions/assertions'

export async function editSecretsHandler(): Promise<void> {
  assertSecretsFileExists()

  executeCommand(
    'sops',
    {
      cwd: ROOT_DIR,
      stdio: 'inherit',
      env: {
        ...process.env,
        SOPS_AGE_KEY_FILE: getAgeKeyFile()
      } as Record<string, string>
    },
    [SECRETS_PATH]
  )

  log.info('Run `pnpm forge secrets hydrate` to regenerate env/.env.local')
}
