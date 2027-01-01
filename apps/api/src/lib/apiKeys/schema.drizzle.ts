import { type RelationsBuilder } from 'drizzle-orm'
import { boolean, pgTable, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'

export const API_KEYS_ENTRIES = pgTable('api_keys__entries', {
  id: uuid('id').defaultRandom().primaryKey(),
  keyId: varchar('key_id', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  icon: varchar('icon', { length: 255 }).notNull(),
  key: varchar('key', { length: 500 }).notNull(),
  exposable: boolean('exposable').default(false).notNull(),
  created: timestamp('created', { mode: 'date' }).defaultNow().notNull(),
  updated: timestamp('updated', { mode: 'date' }).defaultNow().notNull()
})

export const TABLES = { apiKeysEntries: API_KEYS_ENTRIES }

export const relations = (_r: RelationsBuilder<typeof TABLES>) => ({})
