import type { Command } from 'commander'

import executeCommand from '@/utils/commands'
import { ROOT_DIR } from '@/utils/constants'

import { pushSchemaHandler } from './handlers/pushSchemaHandler'
import { testDatabaseHandler } from './handlers/testDatabaseHandler'

export default function setup(program: Command): void {
  const command = program
    .command('db')
    .description('Manage database schemas and migrations')

  command
    .command('test')
    .description('Test the database connection')
    .action(testDatabaseHandler)

  command
    .command('push')
    .description('Push local Drizzle schemas to PostgreSQL database')
    .action(pushSchemaHandler)

  command
    .command('generate')
    .description('Generate SQL migrations from Drizzle schemas')
    .action(() => {
      executeCommand('pnpm', { cwd: ROOT_DIR, stdio: 'inherit' }, [
        '--filter',
        '@lifeforge/server',
        'db:generate'
      ])
    })

  command
    .command('migrate')
    .description('Apply generated SQL migrations')
    .action(() => {
      executeCommand('pnpm', { cwd: ROOT_DIR, stdio: 'inherit' }, [
        '--filter',
        '@lifeforge/server',
        'db:migrate'
      ])
    })
}
