import { log } from '@clack/prompts'
import postgres from 'postgres'

import { failSpinner, startSpinner, stopSpinner } from '@/utils/spinner'

interface DatabaseInfo {
  database: string
  user: string
  version: string
}

export async function testDatabaseHandler(): Promise<void> {
  const databaseUrl = process.env.DATABASE_URL

  if (!databaseUrl) {
    log.error(
      'DATABASE_URL is not set. Run `pnpm forge secrets hydrate` to generate env/.env.local first.'
    )

    process.exit(1)
  }

  startSpinner('Testing database connection...')

  const startedAt = performance.now()

  const sql = postgres(databaseUrl, {
    max: 1,
    connect_timeout: 10
  })

  try {
    const [info] = await sql<DatabaseInfo[]>`
      select
        current_database() as database,
        current_user as "user",
        version() as version
    `

    if (!info) {
      throw new Error('The database returned no rows for the connection test')
    }

    stopSpinner(
      `Connected to ${info.database} as ${info.user} (${Math.round(
        performance.now() - startedAt
      )}ms)`
    )

    const serverVersion = info.version.split(' ').slice(0, 2).join(' ')

    log.info(serverVersion)
    log.info('Database connection is working properly')
  } catch (error) {
    failSpinner(
      `Failed to connect to the database: ${(error as Error).message}`
    )

    process.exit(1)
  } finally {
    await sql.end({ timeout: 5 })
  }
}
