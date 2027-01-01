import { type RelationsBuilder } from 'drizzle-orm'
import { pgTable, real, timestamp, uuid, varchar } from 'drizzle-orm/pg-core'

export const FONTS_FONT_FAMILY_UPLOAD = pgTable('fonts__font_family_upload', {
  id: uuid('id').defaultRandom().primaryKey(),
  displayName: varchar('display_name', { length: 255 }).notNull(),
  family: varchar('family', { length: 255 }).notNull(),
  file: varchar('file', { length: 255 }).notNull(),
  previewFile: varchar('preview_file', { length: 255 }),
  weight: real('weight').default(400).notNull(),
  created: timestamp('created', { mode: 'date' }).defaultNow().notNull(),
  updated: timestamp('updated', { mode: 'date' }).defaultNow().notNull()
})

export const FONTS_PINNED_FONTS = pgTable('fonts__pinned_fonts', {
  family: varchar('family', { length: 255 }).primaryKey(),
  created: timestamp('created', { mode: 'date' }).defaultNow().notNull()
})

export const TABLES = {
  fontsFontFamilyUpload: FONTS_FONT_FAMILY_UPLOAD,
  fontsPinnedFonts: FONTS_PINNED_FONTS
}

export const relations = (_r: RelationsBuilder<typeof TABLES>) => ({})
