import { asc, eq } from 'drizzle-orm'
import z from 'zod'

import { getClearCookieOptions, getCookieOptions } from '../constants/cookie'
import forge from '../forge'
import { authRefreshTokens } from '../schema.drizzle'
import { RefreshTokenService } from '../utils/refreshToken'
import { signAccessToken } from '../utils/accessToken'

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
      .select({ created: authRefreshTokens.created })
      .from(authRefreshTokens)
      .where(eq(authRefreshTokens.family, record.family))
      .orderBy(asc(authRefreshTokens.created))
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
