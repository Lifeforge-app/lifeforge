import { defineRelations } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/postgres-js'
import { type PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import postgres from 'postgres'

import { composeRelations, defineModuleSchema } from '@lifeforge/drizzle'
import { filesSchema } from '@lifeforge/file-storage/server'
import { moduleRegistry } from '@lifeforge/module-runtime/registry'

import * as apiKeysSchema from '../lib/apiKeys/schema.drizzle'
import * as authSchema from '../lib/auth/schema.drizzle'
import * as fontsSchema from '../lib/fonts/schema.drizzle'
import * as userSchema from '../lib/user/schema.drizzle'

const CONNECTION_STRING = process.env.DATABASE_URL!

const CLIENT = postgres(CONNECTION_STRING, { max: 10, prepare: false })

const CORE_TABLES = {
  ...userSchema.TABLES,
  ...authSchema.TABLES,
  ...apiKeysSchema.TABLES,
  ...fontsSchema.TABLES,
  ...filesSchema.tables
}

const CORE_DEFINITION = defineModuleSchema(CORE_TABLES, r =>
  Object.assign(
    {},
    userSchema.relations(r),
    authSchema.relations(r),
    apiKeysSchema.relations(r),
    fontsSchema.relations(r),
    filesSchema.relations(r)
  )
)

moduleRegistry.registerSchemaPart('core', CORE_DEFINITION)

const CORE_RELATIONS = defineRelations(
  CORE_DEFINITION.tables,
  CORE_DEFINITION.relations
)

export type CoreRelations = typeof CORE_RELATIONS

let db: PostgresJsDatabase<CoreRelations> = drizzle({
  client: CLIENT,
  relations: CORE_RELATIONS
})

export { db }

export function initDrizzle(): void {
  db = drizzle({
    client: CLIENT,
    relations: composeRelations(moduleRegistry.schemaParts)
  }) as unknown as PostgresJsDatabase<CoreRelations>
}
