import { forgeRouter } from '@lifeforge/server-utils'
import { verify as argonVerify } from 'argon2'
import { eq } from 'drizzle-orm'
import z from 'zod'

import forge from '../../forge'
import { authPasskeys } from '../../schema.drizzle'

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
      .update(authPasskeys)
      .set({ name, updated: new Date() })
      .where(eq(authPasskeys.id, id))
      .returning({ id: authPasskeys.id })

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

    const passwordHash = user.auth_password_hash

    if (!passwordHash) {
      return response.badRequest('User has no password set')
    }

    const valid = await argonVerify(passwordHash, password)

    if (!valid) {
      return response.badRequest('Incorrect password')
    }

    const removed = await db
      .delete(authPasskeys)
      .where(eq(authPasskeys.id, id))
      .returning({ id: authPasskeys.id })

    if (removed.length === 0) {
      return response.notFound()
    }

    return response.noContent()
  })

export default forgeRouter({ list, rename, remove })
