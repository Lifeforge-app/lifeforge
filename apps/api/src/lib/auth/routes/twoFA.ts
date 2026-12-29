import { decrypt, encrypt } from '@functions/auth/encryption'
import { eq } from 'drizzle-orm'
import { v4 } from 'uuid'
import z from 'zod'

import { users } from '../../user/schema.drizzle'
import { getCookieOptions } from '../constants/cookie'
import forge from '../forge'
import {
  check2FAVerificationRateLimit,
  clear2FAVerificationRateLimit,
  createTOTPSecret,
  pending2FASessions,
  pendingTOTPSetups,
  recordFailed2FAVerification,
  verifyTOTP
} from '../utils/2fa'
import { storeRefreshToken } from '../utils/refreshTokenStore'
import {
  generateFamily,
  generateRefreshToken,
  signAccessToken
} from '../utils/tokens'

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

    pendingTOTPSetups.set(tid, { secret })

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
    const pending = pendingTOTPSetups.get(tid)

    if (!pending) {
      return response.unauthorized()
    }

    const verified = await verifyTOTP(pending.secret, otp)

    if (!verified) {
      return response.unauthorized()
    }

    // Only consume the setup session once verification succeeds, so a wrong or
    // late code can be retried within the TTL.
    pendingTOTPSetups.del(tid)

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
    const verified = await verifyTOTP(secret, otp)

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
    const pending = pending2FASessions.get(tid)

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
    pending2FASessions.del(tid)
    clear2FAVerificationRateLimit(pending.userId)

    const userId = pending.userId
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1'

    const accessToken = signAccessToken(userId)
    const refreshToken = generateRefreshToken()
    const family = generateFamily()

    await storeRefreshToken({
      token: refreshToken,
      family,
      ip
    })

    res.cookie('refresh_token', refreshToken, getCookieOptions(req))

    return response.ok({ accessToken })
  })
