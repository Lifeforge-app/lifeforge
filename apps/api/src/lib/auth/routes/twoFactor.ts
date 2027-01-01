import { eq } from 'drizzle-orm'
import { v4 } from 'uuid'
import z from 'zod'

import { forgeRouter } from '@lifeforge/server-utils'

import { decrypt, encrypt } from '@/core/functions/auth/encryption'

import { USERS } from '../../user/schema.drizzle'
import forge from '../forge'
import {
  PENDING_2FA_SESSIONS,
  PENDING_TOTP_SETUPS,
  check2FAVerificationRateLimit,
  clear2FAVerificationRateLimit,
  createTOTPSecret,
  recordFailed2FAVerification,
  verifyTOTP
} from '../utils/2fa'
import { RefreshTokenService } from '../utils/refreshToken'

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

    const secret = createTOTPSecret()

    const tid = v4()

    PENDING_TOTP_SETUPS.set(tid, { secret })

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
    const pending = PENDING_TOTP_SETUPS.get(tid)

    if (!pending) {
      return response.unauthorized()
    }

    const verified = await verifyTOTP(pending.secret, otp)

    if (!verified) {
      return response.unauthorized()
    }

    // Only consume the setup session once verification succeeds, so a wrong or
    // late code can be retried within the TTL.
    PENDING_TOTP_SETUPS.del(tid)

    const user = await db.query.users.findFirst()

    if (!user) {
      return response.unauthorized()
    }

    await db
      .update(USERS)
      .set({
        twoFASecret: encrypt(pending.secret, MASTER_KEY),
        updated: new Date()
      })
      .where(eq(USERS.id, user.id))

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
    const verified = await verifyTOTP(secret, otp)

    if (!verified) {
      return response.unauthorized()
    }

    await db
      .update(USERS)
      .set({ twoFASecret: null, updated: new Date() })
      .where(eq(USERS.id, user.id))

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
    const pending = PENDING_2FA_SESSIONS.get(tid)

    if (!pending || !check2FAVerificationRateLimit(pending.userId)) {
      return response.unauthorized()
    }

    const user = await db.query.users.findFirst({
      where: { id: pending.userId }
    })

    const encryptedSecret = user?.twoFASecret

    if (!encryptedSecret) {
      return response.unauthorized()
    }

    const secret = decrypt(encryptedSecret, MASTER_KEY)

    const verified = await verifyTOTP(secret, otp)

    if (!verified) {
      recordFailed2FAVerification(pending.userId)

      return response.unauthorized()
    }

    // Only consume the login session once verification succeeds, so a wrong or
    // late code can be retried within the TTL.
    PENDING_2FA_SESSIONS.del(tid)
    clear2FAVerificationRateLimit(pending.userId)

    const accessToken = await RefreshTokenService.issueSession(req, res)

    return response.ok({ accessToken })
  })

export default forgeRouter({ generate, enable, disable, verify })
