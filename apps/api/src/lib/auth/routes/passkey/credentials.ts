import { verify as argonVerify } from 'argon2'
import { eq } from 'drizzle-orm'
import z from 'zod'

import { forgeRouter } from '@lifeforge/server-utils'

import forge from '../../forge'
import { AUTH_PASSKEYS } from '../../schema.drizzle'

export const list = forge
  .query({
    description: 'List registered passkeys',
    input: {},
    output: {
      OK: z.array(
        z.object({
          id: z.string(),
          name: z.string(),
          deviceType: z.string(),
          backedUp: z.boolean(),
          lastUsedAt: z.date().nullable(),
          created: z.date()
        })
      )
    }
  })
  .callback(async ({ db, response }) => {
    const passkeys = await db.query.authPasskeys.findMany()

    passkeys.sort((a, b) => b.created.getTime() - a.created.getTime())

    return response.ok(
      passkeys.map(passkey => ({
        id: passkey.id,
        name: passkey.name,
        deviceType: passkey.device_type,
        backedUp: passkey.backed_up,
        lastUsedAt: passkey.last_used_at,
        created: passkey.created
      }))
    )
  })

export const rename = forge
  .mutation({
    description: 'Rename a registered passkey',
    input: {
      body: z.object({
        id: z.string().uuid(),
        name: z.string().trim().min(1).max(100)
      })
    },
    output: {
      NO_CONTENT: true
    }
  })
  .callback(async ({ db, body: { id, name }, response }) => {
    const updated = await db
      .update(AUTH_PASSKEYS)
      .set({ name, updated: new Date() })
      .where(eq(AUTH_PASSKEYS.id, id))
      .returning({ id: AUTH_PASSKEYS.id })

    if (updated.length === 0) {
      return response.notFound()
    }

    return response.noContent()
  })

export const remove = forge
  .mutation({
    description: 'Remove a registered passkey',
    input: {
      body: z.object({
        id: z.string().uuid(),
        password: z.string().min(1)
      })
    },
    output: {
      NO_CONTENT: true
    }
  })
  .callback(async ({ db, body: { id, password }, response }) => {
    const user = await db.query.users.findFirst()

    if (!user) {
      return response.unauthorized()
    }

    const valid = await argonVerify(user.auth_password_hash, password)

    if (!valid) {
      return response.badRequest('Incorrect password')
    }

    const removed = await db
      .delete(AUTH_PASSKEYS)
      .where(eq(AUTH_PASSKEYS.id, id))
      .returning({ id: AUTH_PASSKEYS.id })

    if (removed.length === 0) {
      return response.notFound()
    }

    return response.noContent()
  })

export default forgeRouter({ list, rename, remove })
