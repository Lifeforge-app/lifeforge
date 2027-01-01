import { verify as argonVerify, hash } from 'argon2'
import dayjs from 'dayjs'
import { eq } from 'drizzle-orm'
import z from 'zod'

import { fileReferenceSchema } from '@lifeforge/file-storage'

import { getClearCookieOptions } from '../../auth/constants/cookie'
import { AUTH_REFRESH_TOKENS } from '../../auth/schema.drizzle'
import forge from '../forge'
import { USERS } from '../schema.drizzle'

export const updateAvatar = forge
  .mutation({
    description: 'Upload new user avatar',
    input: {},
    media: {
      file: {
        optional: false
      }
    },
    output: {
      OK: fileReferenceSchema
    }
  })
  .callback(async ({ media: { file: rawFile }, db, core, response }) => {
    if (!rawFile || typeof rawFile === 'string') {
      return response.badRequest('A valid avatar image must be uploaded')
    }

    const user = await db.query.users.findFirst()

    if (!user) {
      return response.unauthorized()
    }

    const avatarRef = await core.storage.save({
      file: rawFile,
      currentKey: user.avatar || undefined,
      thumbs: ['256x0']
    })

    if (!avatarRef) {
      return response.badRequest('Failed to save avatar')
    }

    await db
      .update(USERS)
      .set({ avatar: avatarRef.key, updated: new Date() })
      .where(eq(USERS.id, user.id))

    return response.ok(avatarRef)
  })

export const deleteAvatar = forge
  .mutation({
    description: 'Remove user avatar',
    input: {},
    output: {
      NO_CONTENT: true
    }
  })
  .callback(async ({ db, core, response }) => {
    const user = await db.query.users.findFirst()

    if (!user) {
      return response.unauthorized()
    }

    if (user.avatar) {
      await core.storage.delete(user.avatar)
    }

    await db
      .update(USERS)
      .set({
        avatar: null,
        updated: new Date()
      })
      .where(eq(USERS.id, user.id))

    return response.noContent()
  })

export const updateProfile = forge
  .mutation({
    description: 'Update user profile information',
    input: {
      body: z.object({
        data: z.object({
          username: z
            .string()
            .regex(/^[a-zA-Z0-9]+$/)
            .optional(),
          email: z.string().email().optional(),
          name: z.string().optional(),
          dateOfBirth: z.string().optional()
        })
      })
    },
    output: {
      NO_CONTENT: true
    }
  })
  .callback(async ({ body: { data }, db, response }) => {
    const user = await db.query.users.findFirst()

    if (!user) {
      return response.unauthorized()
    }

    const updateData: {
      email?: string
      username?: string
      name?: string
      dateOfBirth?: string
      passwordResetTokenHash?: string | null
      passwordResetExpiresAt?: Date | null
      updated?: Date
    } = {}

    if (data.email) {
      updateData.email = data.email
      updateData.passwordResetTokenHash = null
      updateData.passwordResetExpiresAt = null
    }

    if (data.username) updateData.username = data.username
    if (data.name) updateData.name = data.name

    if (data.dateOfBirth) {
      updateData.dateOfBirth = dayjs(data.dateOfBirth).format('YYYY-MM-DD')
    }

    if (Object.keys(updateData).length > 0) {
      updateData.updated = new Date()
      await db.update(USERS).set(updateData).where(eq(USERS.id, user.id))
    }

    return response.noContent()
  })

export const updatePassword = forge
  .mutation({
    description: 'Update user password directly',
    input: {
      body: z
        .object({
          oldPassword: z.string().min(1),
          password: z.string().min(8),
          passwordConfirm: z.string().min(8)
        })
        .refine(data => data.password === data.passwordConfirm, {
          message: "Passwords don't match",
          path: ['passwordConfirm']
        })
    },
    output: {
      NO_CONTENT: true
    }
  })
  .callback(
    async ({ body: { oldPassword, password }, db, req, res, response }) => {
      const user = await db.query.users.findFirst()

      if (!user) {
        return response.unauthorized()
      }

      if (user.smtpHost && user.smtpFromEmail) {
        return response.badRequest(
          'Password reset email is configured. Use the email reset flow instead.'
        )
      }

      const valid = await argonVerify(user.auth_password_hash, oldPassword)

      if (!valid) {
        return response.badRequest('Incorrect old password')
      }

      const newPasswordHash = await hash(password, {
        type: 2 // argon2id
      })

      const updated = await db.transaction(async tx => {
        const updatedUsers = await tx
          .update(USERS)
          .set({
            auth_password_hash: newPasswordHash,
            passwordResetTokenHash: null,
            passwordResetExpiresAt: null,
            updated: new Date()
          })
          .where(eq(USERS.id, user.id))
          .returning({ id: USERS.id })

        if (updatedUsers.length === 0) return false

        await tx
          .update(AUTH_REFRESH_TOKENS)
          .set({
            revoked: true,
            updated: new Date()
          })
          .where(eq(AUTH_REFRESH_TOKENS.revoked, false))

        return true
      })

      if (!updated) {
        return response.unauthorized()
      }

      res.cookie('refresh_token', '', getClearCookieOptions(req))

      return response.noContent()
    }
  )
