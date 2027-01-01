import { forgeRouter } from '@lifeforge/server-utils'
import { eq } from 'drizzle-orm'
import z from 'zod'

import { decrypt, encrypt } from '@/core/functions/auth/encryption'

import { users } from '../../user/schema.drizzle'
import forge from '../forge'
import { twoFAService } from '../services/2fa'
import { RefreshTokenService } from '../services/refreshToken'

const MASTER_KEY = process.env.MASTER_KEY!

export const generate = forge
  .mutation({
    description: 'Generate 2FA authenticator app setup link',
    input: {},
    output: {
      OK: z.object({
        tid: z.string(),
        link: z.string()
      })
    }
  })
  .callback(async ({ db, response }) => {
    const user = await db.query.users.findFirst()

    if (!user) {
      return response.unauthorized()
    }

    const secret = twoFAService.createTOTPSecret()

    const tid = twoFAService.createTOTPSetup(secret)

    const otpauthUrl = `otpauth://totp/${encodeURIComponent(user.email)}?secret=${secret}&issuer=LifeForge.`

    return response.ok({
      tid,
      link: otpauthUrl
    })
  })

export const enable = forge
  .mutation({
    description: 'Verify OTP and enable two-factor authentication',
    input: {
      body: z.object({
        otp: z.string(),
        tid: z.string()
      })
    },
    output: {
      NO_CONTENT: true
    }
  })
  .callback(async ({ db, body: { otp, tid }, response }) => {
    const pending = twoFAService.getPendingTOTPSetup(tid)

    if (!pending) {
      return response.unauthorized()
    }

    const verified = await twoFAService.verifyTOTP(pending.secret, otp)

    if (!verified) {
      return response.unauthorized()
    }

    // Only consume the setup session once verification succeeds, so a wrong or
    // late code can be retried within the TTL.
    twoFAService.clearTOTPSetup(tid)

    const user = await db.query.users.findFirst()

    if (!user) {
      return response.unauthorized()
    }

    await db
      .update(users)
      .set({
        twoFASecret: encrypt(pending.secret, MASTER_KEY),
        updated: new Date()
      })
      .where(eq(users.id, user.id))

    return response.noContent()
  })

export const disable = forge
  .mutation({
    description: 'Disable two-factor authentication',
    input: {
      body: z.object({
        otp: z.string().min(1)
      })
    },
    output: {
      NO_CONTENT: true
    }
  })
  .callback(async ({ db, body: { otp }, response }) => {
    const user = await db.query.users.findFirst()

    if (!user) {
      return response.unauthorized()
    }

    if (!user.twoFASecret) {
      return response.badRequest('Two-factor authentication is not enabled')
    }

    const secret = decrypt(user.twoFASecret, MASTER_KEY)
    const verified = await twoFAService.verifyTOTP(secret, otp)

    if (!verified) {
      return response.unauthorized()
    }

    await db
      .update(users)
      .set({ twoFASecret: null, updated: new Date() })
      .where(eq(users.id, user.id))

    return response.noContent()
  })

export const verify = forge
  .mutation({
    description: 'Verify two-factor authentication code during login',
    noAuth: true,
    input: {
      body: z.object({
        otp: z.string(),
        tid: z.string()
      })
    },
    output: {
      OK: z.object({
        accessToken: z.string()
      })
    }
  })
  .callback(async ({ db, body: { otp, tid }, req, res, response }) => {
    const pending = twoFAService.getPending2FASession(tid)

    if (!pending) {
      return response.unauthorized()
    }

    if (!twoFAService.checkRateLimit(pending.userId)) {
      return response.tooManyRequests()
    }

    const user = await db.query.users.findFirst({
      where: { id: pending.userId }
    })

    const encryptedSecret = user?.twoFASecret

    if (!encryptedSecret) {
      return response.unauthorized()
    }

    const secret = decrypt(encryptedSecret, MASTER_KEY)

    const verified = await twoFAService.verifyTOTP(secret, otp)

    if (!verified) {
      twoFAService.recordFailedVerification(pending.userId)

      return response.unauthorized()
    }

    // Only consume the login session once verification succeeds, so a wrong or
    // late code can be retried within the TTL.
    twoFAService.clear2FASession(tid)
    twoFAService.clearRateLimit(pending.userId)

    const accessToken = await RefreshTokenService.issueSession(req, res)

    return response.ok({ accessToken })
  })

export default forgeRouter({ generate, enable, disable, verify })
