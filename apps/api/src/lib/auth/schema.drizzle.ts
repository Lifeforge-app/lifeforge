import { type RelationsBuilder } from 'drizzle-orm'
import {
  boolean,
  integer,
  json,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar
} from 'drizzle-orm/pg-core'

export const AUTH_REFRESH_TOKENS = pgTable('auth__refresh_tokens', {
  id: uuid('id').defaultRandom().primaryKey(),
  token_hash: varchar('token_hash', { length: 255 }).notNull(),
  family: varchar('family', { length: 255 }).notNull(),
  bound_ip: varchar('bound_ip', { length: 255 }).notNull(),
  last_ip: varchar('last_ip', { length: 255 }).notNull(),
  expires_at: timestamp('expires_at', { mode: 'date' }).notNull(),
  revoked: boolean('revoked').default(false).notNull(),
  last_used_at: timestamp('last_used_at', { mode: 'date' })
    .defaultNow()
    .notNull(),
  created: timestamp('created', { mode: 'date' }).defaultNow().notNull(),
  updated: timestamp('updated', { mode: 'date' }).defaultNow().notNull()
})

export const AUTH_OAUTH_PROVIDERS = pgTable('auth__oauth_providers', {
  id: uuid('id').defaultRandom().primaryKey(),
  provider: varchar('provider', { length: 255 }).notNull().unique(),
  enabled: boolean('enabled').default(false).notNull(),
  client_id: varchar('client_id', { length: 500 }),
  client_secret: varchar('client_secret', { length: 500 }),
  created: timestamp('created', { mode: 'date' }).defaultNow().notNull(),
  updated: timestamp('updated', { mode: 'date' }).defaultNow().notNull()
})

export const AUTH_PASSKEYS = pgTable('auth__passkeys', {
  id: uuid('id').defaultRandom().primaryKey(),
  credential_id: varchar('credential_id', { length: 1024 }).notNull().unique(),
  public_key: text('public_key').notNull(),
  counter: integer('counter').default(0).notNull(),
  transports: json('transports').$type<string[]>().default([]).notNull(),
  name: varchar('name', { length: 100 }).notNull(),
  device_type: varchar('device_type', {
    length: 50,
    enum: ['singleDevice', 'multiDevice']
  })
    .default('singleDevice')
    .notNull(),
  backed_up: boolean('backed_up').default(false).notNull(),
  last_used_at: timestamp('last_used_at', { mode: 'date' }),
  created: timestamp('created', { mode: 'date' }).defaultNow().notNull(),
  updated: timestamp('updated', { mode: 'date' }).defaultNow().notNull()
})

export const TABLES = {
  authRefreshTokens: AUTH_REFRESH_TOKENS,
  authOAuthProviders: AUTH_OAUTH_PROVIDERS,
  authPasskeys: AUTH_PASSKEYS
}

export const relations = (_r: RelationsBuilder<typeof TABLES>) => ({})
