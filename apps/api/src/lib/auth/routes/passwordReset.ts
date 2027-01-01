import { hash } from 'argon2'
import { and, eq } from 'drizzle-orm'
import crypto from 'node:crypto'
import z from 'zod'

import { forgeRouter } from '@lifeforge/server-utils'

import { createCache } from '@/core/functions/cache'
import { CORE_LOGGER } from '@/core/functions/logging'
import { resolveOrigin } from '@/core/routes/constants/corsAllowedOrigins'

import { USERS } from '../../user/schema.drizzle'
import { getClearCookieOptions } from '../constants/cookie'
import forge from '../forge'
import { AUTH_REFRESH_TOKENS } from '../schema.drizzle'

const TOKEN_TTL_MS = 30 * 60 * 1000
const REQUEST_COOLDOWN_MS = 60 * 1000
const REQUEST_CACHE = createCache<number>('password-reset-request-cooldown', {
  stdTTL: 60
})
const REQUEST_KEY = 'request'

export const request = forge
  .mutation({
    description: 'Send password reset email to the account email',
    noAuth: true,
    input: {},
    output: {
      NO_CONTENT: true
    }
  })
  .callback(async ({ db, core, req, response }) => {
    const user = await db.query.users.findFirst()

    if (!user) {
      return response.badRequest('No account exists')
    }

    if (!user.smtpHost || !user.smtpFromEmail) {
      return response.badRequest('SMTP configuration is incomplete')
    }

    const origin = resolveOrigin(req)

    if (!origin) {
      return response.badRequest('No allowed origin is configured')
    }

    const lastRequestedAt = REQUEST_CACHE.get(REQUEST_KEY)

    if (
      lastRequestedAt !== undefined &&
      Date.now() - lastRequestedAt < REQUEST_COOLDOWN_MS
    ) {
      return response.badRequest(
        'Please wait a minute before requesting another reset email'
      )
    }

    REQUEST_CACHE.set(REQUEST_KEY, Date.now())

    const token = crypto.randomBytes(32).toString('base64url')
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex')
    const expiresAt = new Date(Date.now() + TOKEN_TTL_MS)
    const resetUrl = `${origin}/reset-password?token=${encodeURIComponent(token)}`

    await db
      .update(USERS)
      .set({
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: expiresAt,
        updated: new Date()
      })
      .where(eq(USERS.id, user.id))

    try {
      await core.mail.send({
        to: user.email,
        subject: 'Reset your LifeForge password',
        title: 'Reset your password',
        previewText: 'Use this link to reset your LifeForge password.',
        content:
          'A password reset was requested for your LifeForge account. Click the button below to choose a new password. This link expires in 30 minutes.<br><br>If you did not request this, you can safely ignore this email.',
        text: 'A password reset was requested for your LifeForge account. Use the link below to choose a new password. This link expires in 30 minutes. If you did not request this, you can safely ignore this email.',
        action: {
          label: 'Reset password',
          url: resetUrl
        }
      })
    } catch (error) {
      REQUEST_CACHE.del(REQUEST_KEY)

      await db
        .update(USERS)
        .set({
          passwordResetTokenHash: null,
          passwordResetExpiresAt: null,
          updated: new Date()
        })
        .where(eq(USERS.id, user.id))

      CORE_LOGGER.error(
        `Failed to send password reset email: ${
          error instanceof Error ? error.message : String(error)
        }`
      )

      return response.badRequest(
        error instanceof Error
          ? error.message
          : 'Failed to send password reset email'
      )
    }

    return response.noContent()
  })

export const reset = forge
  .mutation({
    description: 'Reset password using a password reset token',
    noAuth: true,
    input: {
      body: z
        .object({
          token: z.string().min(1),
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
  .callback(async ({ db, body: { token, password }, req, res, response }) => {
    const user = await db.query.users.findFirst()
    const tokenHash = user?.passwordResetTokenHash

    if (
      !user ||
      !tokenHash ||
      !user.passwordResetExpiresAt ||
      new Date(user.passwordResetExpiresAt).getTime() <= Date.now()
    ) {
      return response.badRequest('Invalid or expired reset link')
    }

    const actualHash = crypto.createHash('sha256').update(token).digest()
    const storedHash = Buffer.from(tokenHash, 'hex')

    if (
      storedHash.length !== actualHash.length ||
      !crypto.timingSafeEqual(storedHash, actualHash)
    ) {
      return response.badRequest('Invalid or expired reset link')
    }

    const passwordHash = await hash(password, {
      type: 2 // argon2id
    })

    const consumed = await db.transaction(async tx => {
      const updatedUsers = await tx
        .update(USERS)
        .set({
          auth_password_hash: passwordHash,
          passwordResetTokenHash: null,
          passwordResetExpiresAt: null,
          updated: new Date()
        })
        .where(
          and(
            eq(USERS.id, user.id),
            eq(USERS.passwordResetTokenHash, tokenHash)
          )
        )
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

    if (!consumed) {
      return response.badRequest('Invalid or expired reset link')
    }

    res.cookie('refresh_token', '', getClearCookieOptions(req))

    return response.noContent()
  })

export default forgeRouter({ request, reset })
