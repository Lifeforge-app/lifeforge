import { count, desc, eq, ilike, or } from 'drizzle-orm'
import { createSelectSchema } from 'drizzle-orm/zod'
import { unlink } from 'node:fs/promises'
import z from 'zod'

import { fileReferenceSchema } from '@lifeforge/file-storage'

import forge from '../forge'
import { FONTS_FONT_FAMILY_UPLOAD } from '../schema.drizzle'
import { optimizeFontFile, toWoff2FileName } from '../utils/optimizeFont'

const VALID_FONT_EXTENSIONS = ['.ttf', '.otf', '.woff', '.woff2']

function isValidFontFile(filename: string): boolean {
  const ext = filename.toLowerCase().slice(filename.lastIndexOf('.'))

  return VALID_FONT_EXTENSIONS.includes(ext)
}

const FONT_UPLOAD_SCHEMA = createSelectSchema(FONTS_FONT_FAMILY_UPLOAD)
  .omit({ file: true, previewFile: true })
  .extend({
    file: fileReferenceSchema.nullable(),
    previewFile: fileReferenceSchema.nullable()
  })

const LOGIN_FONT_SCHEMA = z.object({
  family: z.string(),
  weight: z.number(),
  file: fileReferenceSchema.nullable()
})

export const list = forge
  .query({
    description: 'List custom uploaded fonts with pagination and search',
    input: {
      query: z.object({
        page: z.string().optional(),
        perPage: z.string().optional(),
        q: z.string().optional()
      })
    },
    output: {
      OK: z.object({
        items: z.array(FONT_UPLOAD_SCHEMA),
        page: z.number(),
        perPage: z.number(),
        totalItems: z.number(),
        totalPages: z.number()
      })
    }
  })
  .callback(async ({ db, core, query: { page, perPage, q }, response }) => {
    const parsedPage = Math.max(1, parseInt(page ?? '1', 10) || 1)
    const parsedPerPage = Math.min(
      100,
      Math.max(1, parseInt(perPage ?? '10', 10) || 10)
    )
    const searchTerm = q?.trim()

    const where = searchTerm
      ? or(
          ilike(FONTS_FONT_FAMILY_UPLOAD.displayName, `%${searchTerm}%`),
          ilike(FONTS_FONT_FAMILY_UPLOAD.family, `%${searchTerm}%`)
        )
      : undefined

    const [records, [totalRow]] = await Promise.all([
      db
        .select()
        .from(FONTS_FONT_FAMILY_UPLOAD)
        .where(where)
        .orderBy(desc(FONTS_FONT_FAMILY_UPLOAD.created))
        .limit(parsedPerPage)
        .offset((parsedPage - 1) * parsedPerPage),
      db.select({ value: count() }).from(FONTS_FONT_FAMILY_UPLOAD).where(where)
    ])

    const totalItems = totalRow?.value ?? 0

    return response.ok({
      items: await Promise.all(
        records.map(async record => {
          const [file, previewFile] = await Promise.all([
            record.file ? core.storage.getReference(record.file) : null,
            record.previewFile
              ? core.storage.getReference(record.previewFile)
              : null
          ])

          return {
            id: record.id,
            displayName: record.displayName,
            family: record.family,
            file,
            previewFile,
            weight: record.weight,
            created: record.created,
            updated: record.updated
          }
        })
      ),
      page: parsedPage,
      perPage: parsedPerPage,
      totalItems,
      totalPages: Math.ceil(totalItems / parsedPerPage)
    })
  })

export const get = forge
  .query({
    description: 'Get a specific custom font by ID',
    input: {
      query: z.object({
        id: z.string()
      })
    },
    output: {
      OK: FONT_UPLOAD_SCHEMA
    }
  })
  .callback(async ({ db, core, query: { id }, response }) => {
    const record = await db.query.fontsFontFamilyUpload.findFirst({
      where: { id }
    })

    if (!record) {
      return response.notFound()
    }

    const [file, previewFile] = await Promise.all([
      record.file ? core.storage.getReference(record.file) : null,
      record.previewFile ? core.storage.getReference(record.previewFile) : null
    ])

    return response.ok({
      id: record.id,
      displayName: record.displayName,
      family: record.family,
      file,
      previewFile,
      weight: record.weight,
      created: record.created,
      updated: record.updated
    })
  })

export const getForLogin = forge
  .query({
    description: 'Get the custom font selected for the login page',
    noAuth: true,
    input: {},
    output: {
      OK: LOGIN_FONT_SCHEMA
    }
  })
  .callback(async ({ db, core, response }) => {
    const user = await db.query.users.findFirst()

    if (
      !user ||
      !user.applyThemeToLogin ||
      !user.fontFamily?.startsWith('custom:')
    ) {
      return response.unauthorized()
    }

    const record = await db.query.fontsFontFamilyUpload.findFirst({
      where: { id: user.fontFamily.replace('custom:', '') }
    })

    if (!record) {
      return response.unauthorized()
    }

    return response.ok({
      family: record.family,
      weight: record.weight,
      file: record.file ? await core.storage.getReference(record.file) : null
    })
  })

export const upload = forge
  .mutation({
    description: 'Upload a new custom font',
    input: {
      query: z.object({
        id: z.string().optional()
      }),
      body: z.object({
        displayName: z.string().min(1, 'Display name is required'),
        family: z.string().min(1, 'Font family is required'),
        weight: z.number().min(100).max(900).default(400)
      })
    },
    media: {
      file: {
        optional: false
      }
    },
    output: {
      OK: FONT_UPLOAD_SCHEMA
    }
  })
  .callback(
    async ({
      db,
      query: { id },
      body: { displayName, family, weight },
      media: { file },
      core,
      response
    }) => {
      if (!file || typeof file === 'string') {
        return response.badRequest('A valid font file must be uploaded')
      }

      if (!isValidFontFile(file.originalName)) {
        return response.badRequest(
          'Invalid file type. Only TTF, OTF, WOFF, and WOFF2 files are allowed.'
        )
      }

      let existingFileKey: string | undefined
      let existingPreviewKey: string | null | undefined

      if (id) {
        const existing = await db.query.fontsFontFamilyUpload.findFirst({
          where: { id }
        })

        if (!existing) {
          return response.notFound()
        }
        existingFileKey = existing.file
        existingPreviewKey = existing.previewFile
      }

      let originalBuffer: Buffer

      try {
        originalBuffer = await file.read()
      } finally {
        await unlink(file.path).catch(() => {})
      }

      const optimized = await optimizeFontFile(
        originalBuffer,
        file.originalName,
        file.mimeType
      )

      const fileKey = await core.storage.save({
        file: {
          buffer: optimized.fullBuffer,
          originalName: optimized.fullOriginalName,
          mimeType: optimized.fullMimeType
        },
        currentKey: existingFileKey
      })

      if (!fileKey) {
        return response.badRequest('Failed to save font file')
      }

      const previewKey = optimized.previewBuffer
        ? await core.storage.save({
            file: {
              buffer: optimized.previewBuffer,
              originalName: toWoff2FileName(file.originalName, '-preview'),
              mimeType: 'font/woff2'
            },
            currentKey: existingPreviewKey ?? undefined
          })
        : existingPreviewKey
          ? await core.storage.save({
              file: 'removed',
              currentKey: existingPreviewKey
            })
          : null

      if (id) {
        const [updated] = await db
          .update(FONTS_FONT_FAMILY_UPLOAD)
          .set({
            displayName,
            family,
            weight,
            file: fileKey.key,
            previewFile: previewKey?.key ?? null,
            updated: new Date()
          })
          .where(eq(FONTS_FONT_FAMILY_UPLOAD.id, id))
          .returning()

        if (!updated) {
          return response.notFound()
        }

        return response.ok({
          id: updated.id,
          displayName: updated.displayName,
          family: updated.family,
          file: fileKey,
          previewFile: previewKey,
          weight: updated.weight,
          created: updated.created,
          updated: updated.updated
        })
      }

      const [created] = await db
        .insert(FONTS_FONT_FAMILY_UPLOAD)
        .values({
          displayName,
          family,
          weight,
          file: fileKey.key,
          previewFile: previewKey?.key ?? null
        })
        .returning()

      if (!created) {
        return response.badRequest('Failed to create font')
      }

      return response.ok({
        id: created.id,
        displayName: created.displayName,
        family: created.family,
        file: fileKey,
        previewFile: previewKey,
        weight: created.weight,
        created: created.created,
        updated: created.updated
      })
    }
  )

export const remove = forge
  .mutation({
    description: 'Delete a custom font',
    input: {
      query: z.object({
        id: z.string()
      })
    },
    output: {
      NO_CONTENT: true
    }
  })
  .callback(async ({ db, core, query: { id }, response }) => {
    const record = await db.query.fontsFontFamilyUpload.findFirst({
      where: { id }
    })

    if (!record) {
      return response.notFound()
    }

    if (record.file) {
      await core.storage.delete(record.file)
    }

    if (record.previewFile) {
      await core.storage.delete(record.previewFile)
    }

    await db
      .delete(FONTS_FONT_FAMILY_UPLOAD)
      .where(eq(FONTS_FONT_FAMILY_UPLOAD.id, id))

    return response.noContent()
  })
