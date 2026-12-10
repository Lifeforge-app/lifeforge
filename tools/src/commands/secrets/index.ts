import type { Command } from 'commander'

import { checkSecretsHandler } from './handlers/checkSecretsHandler'
import { editSecretsHandler } from './handlers/editSecretsHandler'
import { hydrateSecretsHandler } from './handlers/hydrateSecretsHandler'
import { paperSecretsHandler } from './handlers/paperSecretsHandler'

export default function setup(program: Command): void {
  const command = program
    .command('secrets')
    .description('Manage secrets stored in env/secrets.enc.env (SOPS + age)')

  command
    .command('hydrate')
    .description(
      'Regenerate env/.env.local from env/.env.example and env/secrets.enc.env'
    )
    .action(hydrateSecretsHandler)

  command
    .command('check')
    .description(
      'Verify env/secrets.enc.env and detect drift in env/.env.local'
    )
    .action(checkSecretsHandler)

  command
    .command('edit')
    .description('Edit env/secrets.enc.env with SOPS')
    .action(editSecretsHandler)

  command
    .command('paper')
    .alias('qr')
    .description('Generate a printable recovery sheet for the age identity')
    .option(
      '-o, --output <path>',
      'where to write the sheet (default: ~/Documents/lifeforge-recovery-sheet.html)'
    )
    .option('--open', 'open the sheet after writing it')
    .action(paperSecretsHandler)
}
