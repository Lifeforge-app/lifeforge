import { verify as argonVerify } from 'argon2'
import { asc, eq } from 'drizzle-orm'
import z from 'zod'

import { forgeRouter } from '@lifeforge/server-utils'

import { getClearCookieOptions, getCookieOptions } from '../constants/cookie'
import forge from '../forge'
import { AUTH_REFRESH_TOKENS } from '../schema.drizzle'
import { create2FASession } from '../utils/2fa'
import { signAccessToken } from '../utils/accessToken'
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  recordFailedLogin
} from '../utils/loginRateLimiter'
import { RefreshTokenService } from '../utils/refreshToken'

export const login = forge
  .mutation({
    description: 'Authenticate user with email and password',
    noAuth: true,
    input: {
      body: z.object({
        emailOrUsername: z.string(),
        password: z.string().min(1)
      })
    },
    output: {
      OK: z.union([
        z.object({
          accessToken: z.string()
        }),
        z.object({
          state: z.literal('2fa_required'),
          tid: z.string()
        })
      ])
    }
  })
  .callback(
    async ({ db, body: { emailOrUsername, password }, req, res, response }) => {
      const ip = req.ip || req.socket.remoteAddress || '127.0.0.1'

      if (!checkLoginRateLimit(ip)) {
        return response.unauthorized()
      }

      const user = await db.query.users.findFirst({
        where: {
          OR: [{ email: emailOrUsername }, { username: emailOrUsername }]
        }
      })

      if (!user) {
        recordFailedLogin(ip)

        return response.unauthorized()
      }

      const valid = await argonVerify(user.auth_password_hash, password)

      if (!valid) {
        recordFailedLogin(ip)

        return response.unauthorized()
      }

      clearLoginRateLimit(ip)

      if (user.twoFASecret) {
        const tid = await create2FASession(user.id)

        return response.ok({
          state: '2fa_required' as const,
          tid
        })
      }

      const accessToken = await RefreshTokenService.issueSession(req, res)

      return response.ok({ accessToken })
    }
  )

export const logout = forge
  .mutation({
    description: 'Invalidate refresh token and clear session',
    noAuth: true,
    input: {},
    output: {
      OK: z.boolean()
    }
  })
  .callback(async ({ req, res, response }) => {
    const refreshToken = req.cookies.refresh_token as string | undefined

    if (!refreshToken) {
      return response.unauthorized()
    }

    const record = await RefreshTokenService.findToken(refreshToken)

    if (!record) {
      res.cookie('refresh_token', '', getClearCookieOptions(req))

      return response.unauthorized()
    }

    await RefreshTokenService.revokeFamily(record.family)

    res.cookie('refresh_token', '', getClearCookieOptions(req))

    return response.ok(true)
  })

export const refresh = forge
  .mutation({
    description: 'Refresh access token using refresh token cookie',
    noAuth: true,
    input: {},
    output: {
      OK: z.object({
        accessToken: z.string()
      })
    }
  })
  .callback(async ({ db, req, res, response }) => {
    const refreshToken = req.cookies.refresh_token as string | undefined

    if (!refreshToken) {
      return response.unauthorized()
    }

    const record = await RefreshTokenService.findToken(refreshToken)

    if (!record) {
      return response.unauthorized()
    }

    if (record.revoked) {
      await RefreshTokenService.revokeFamily(record.family)

      return response.unauthorized()
    }

    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1'

    if (record.bound_ip !== ip) {
      await RefreshTokenService.revokeFamily(record.family)

      return response.unauthorized()
    }

    const now = Date.now()

    if (new Date(record.expires_at).getTime() < now) {
      return response.unauthorized()
    }

    const [familyStart] = await db
      .select({ created: AUTH_REFRESH_TOKENS.created })
      .from(AUTH_REFRESH_TOKENS)
      .where(eq(AUTH_REFRESH_TOKENS.family, record.family))
      .orderBy(asc(AUTH_REFRESH_TOKENS.created))
      .limit(1)

    if (
      familyStart &&
      now - familyStart.created.getTime() >
        RefreshTokenService.MAX_SESSION_AGE_MS
    ) {
      await RefreshTokenService.revokeFamily(record.family)
      res.cookie('refresh_token', '', getClearCookieOptions(req))

      return response.unauthorized()
    }

    const user = await db.query.users.findFirst()

    if (!user) {
      return response.unauthorized()
    }

    const accessToken = signAccessToken(record.family)
    const newRefreshToken = RefreshTokenService.generateRefreshToken()

    const rotated = await RefreshTokenService.rotateToken({
      oldTokenHash: record.token_hash,
      newToken: newRefreshToken,
      ip,
      family: record.family
    })

    if (!rotated) {
      await RefreshTokenService.revokeFamily(record.family)
      res.cookie('refresh_token', '', getClearCookieOptions(req))

      return response.unauthorized()
    }

    res.cookie('refresh_token', newRefreshToken, getCookieOptions(req))

    return response.ok({ accessToken })
  })

export default forgeRouter({ login, logout, refresh })
