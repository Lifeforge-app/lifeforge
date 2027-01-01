import { eq } from 'drizzle-orm'
import { createSelectSchema } from 'drizzle-orm/zod'
import z from 'zod'

import { forgeRouter } from '@lifeforge/server-utils'

import { decrypt, encrypt } from '@/core/functions/auth/encryption'

import forge from '../forge'
import { API_KEYS_ENTRIES } from '../schema.drizzle'

const ENTRY_SCHEMA = createSelectSchema(API_KEYS_ENTRIES)

const get = forge
  .query({
    description:
      'Retrieve API key by key ID. Only exposable keys can be retrieved.',
    input: {
      query: z.object({
        keyId: z.string()
      })
    },
    output: {
      OK: z.string().nullable()
    }
  })
  .callback(async ({ db, query: { keyId }, response }) => {
    const entry = await db.query.apiKeysEntries.findFirst({
      where: { keyId }
    })

    if (!entry) {
      return response.ok(null)
    }

    if (!entry.exposable) {
      return response.forbidden()
    }

    try {
      const decryptedKey = decrypt(
        entry.key,
        process.env.MASTER_KEY!
      ).toString()

      return response.ok(decryptedKey)
    } catch {
      return response.forbidden()
    }
  })

const list = forge
  .query({
    description: 'Retrieve all API key entries',
    input: {},
    output: {
      OK: z.array(ENTRY_SCHEMA)
    }
  })
  .callback(async ({ db, response }) => {
    const entries = await db.query.apiKeysEntries.findMany({
      orderBy: { name: 'asc' }
    })

    const mappedEntries = entries.map(entry => ({
      id: entry.id,
      keyId: entry.keyId,
      name: entry.name,
      icon: entry.icon,
      key: decrypt(entry.key, process.env.MASTER_KEY!).toString().slice(-4),
      exposable: entry.exposable,
      created: entry.created,
      updated: entry.updated
    }))

    return response.ok(mappedEntries)
  })

const checkKeys = forge
  .query({
    description: 'Verify if API keys exist.',
    input: {
      query: z.object({
        keys: z.string()
      })
    },
    output: {
      OK: z.boolean()
    }
  })
  .callback(async ({ query: { keys }, core: { api }, response }) => {
    for (const key of keys.split(',')) {
      try {
        await api.getAPIKey(key)
      } catch {
        return response.ok(false)
      }
    }

    return response.ok(true)
  })

const create = forge
  .mutation({
    description: 'Create a new API key entry',
    input: {
      body: z.object({
        keyId: z.string(),
        name: z.string(),
        icon: z.string(),
        key: z.string(),
        exposable: z.boolean()
      })
    },
    output: {
      CREATED: ENTRY_SCHEMA
    }
  })
  .callback(
    async ({ db, body: { keyId, name, icon, key, exposable }, response }) => {
      const encryptedKey = encrypt(key, process.env.MASTER_KEY!)

      const [entry] = await db
        .insert(API_KEYS_ENTRIES)
        .values({
          keyId,
          name,
          icon,
          exposable,
          key: encryptedKey
        })
        .returning()

      if (!entry) {
        return response.badRequest('Failed to create API key entry')
      }

      return response.created({
        ...entry,
        key: key.slice(-4),
        created: entry.created,
        updated: entry.updated
      })
    }
  )

const update = forge
  .mutation({
    description: 'Update an existing API key entry',
    input: {
      query: z.object({
        id: z.string()
      }),
      body: z.object({
        keyId: z.string(),
        name: z.string(),
        icon: z.string(),
        key: z.string(),
        exposable: z.boolean(),
        overrideKey: z.boolean()
      })
    },
    output: {
      OK: ENTRY_SCHEMA
    }
  })
  .callback(
    async ({
      db,
      query: { id },
      body: { keyId, name, icon, key, exposable, overrideKey },
      response
    }) => {
      const encryptedKey = encrypt(key, process.env.MASTER_KEY!)

      const [updatedEntry] = await db
        .update(API_KEYS_ENTRIES)
        .set({
          keyId,
          name,
          icon,
          exposable,
          ...(overrideKey ? { key: encryptedKey } : {}),
          updated: new Date()
        })
        .where(eq(API_KEYS_ENTRIES.id, id))
        .returning()

      if (!updatedEntry) {
        return response.notFound()
      }

      return response.ok({
        ...updatedEntry,
        key: key.slice(-4),
        created: updatedEntry.created,
        updated: updatedEntry.updated
      })
    }
  )

const remove = forge
  .mutation({
    description: 'Delete an API key entry',
    input: {
      query: z.object({
        id: z.string()
      })
    },
    output: {
      NO_CONTENT: true
    }
  })
  .callback(async ({ db, query: { id }, response }) => {
    const [deleted] = await db
      .delete(API_KEYS_ENTRIES)
      .where(eq(API_KEYS_ENTRIES.id, id))
      .returning()

    if (!deleted) {
      return response.notFound()
    }

    return response.noContent()
  })

export default forgeRouter({
  get,
  list,
  checkKeys,
  create,
  update,
  remove
})
