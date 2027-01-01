import { type RelationsBuilder, sql } from 'drizzle-orm'
import {
  boolean,
  integer,
  json,
  pgTable,
  real,
  timestamp,
  uniqueIndex,
  uuid,
  varchar
} from 'drizzle-orm/pg-core'

export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    emailVisibility: boolean('email_visibility').default(false).notNull(),
    verified: boolean('verified').default(false).notNull(),
    username: varchar('username', { length: 150 }).notNull().unique(),
    name: varchar('name', { length: 255 }),
    avatar: varchar('avatar', { length: 255 }),
    dateOfBirth: varchar('date_of_birth', { length: 50 }),
    theme: varchar('theme', { length: 50, enum: ['system', 'light', 'dark'] })
      .default('system')
      .notNull(),
    color: varchar('color', { length: 50 }),
    bgTemp: varchar('bg_temp', { length: 255 }),
    bgImage: varchar('bg_image', { length: 255 }),
    backdropFilters: json('backdrop_filters').$type<Record<string, unknown>>(),
    fontFamily: varchar('font_family', { length: 255 }),
    dashboardLayout: json('dashboard_layout').$type<Record<string, unknown>>(),
    lockedModules: json('locked_modules')
      .$type<string[]>()
      .default([])
      .notNull(),
    APIKeysMasterPasswordHash: varchar('api_keys_master_password_hash', {
      length: 255
    }),
    twoFASecret: varchar('two_fa_secret', { length: 255 }),
    fontScale: real('font_scale').default(1.0).notNull(),
    borderRadiusMultiplier: real('border_radius_multiplier')
      .default(1.0)
      .notNull(),
    bordered: boolean('bordered').default(false).notNull(),
    applyThemeToLogin: boolean('apply_theme_to_login').default(false).notNull(),
    language: varchar('language', { length: 50 }).default('en').notNull(),
    auth_password_hash: varchar('auth_password_hash', { length: 255 }).notNull(),
    passwordResetTokenHash: varchar('password_reset_token_hash', {
      length: 255
    }),
    passwordResetExpiresAt: timestamp('password_reset_expires_at', {
      mode: 'date'
    }),
    smtpHost: varchar('smtp_host', { length: 255 }),
    smtpPort: integer('smtp_port'),
    smtpSecure: boolean('smtp_secure').default(false).notNull(),
    smtpUsername: varchar('smtp_username', { length: 255 }),
    smtpPassword: varchar('smtp_password', { length: 500 }),
    smtpFromName: varchar('smtp_from_name', { length: 255 }),
    smtpFromEmail: varchar('smtp_from_email', { length: 255 }),
    created: timestamp('created', { mode: 'date' }).defaultNow().notNull(),
    updated: timestamp('updated', { mode: 'date' }).defaultNow().notNull()
  },
  _table => [uniqueIndex('users_singleton_idx').on(sql`(true)`)]
)

export const tables = { users }

export const relations = (_r: RelationsBuilder<typeof tables>) => ({})
