import { asc, eq } from 'drizzle-orm'
import z from 'zod'

import { getClearCookieOptions, getCookieOptions } from '../constants/cookie'
import forge from '../forge'
import { authRefreshTokens } from '../schema.drizzle'
import {
  findToken,
  revokeFamily,
  rotateToken
} from '../utils/refreshTokenStore'
import {
  generateRefreshToken,
  MAX_SESSION_AGE_MS,
  signAccessToken
} from '../utils/tokens'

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

    const record = await findToken(refreshToken)

    if (!record) {
      return response.unauthorized()
    }

    if (record.revoked) {
      await revokeFamily(record.family)

      return response.unauthorized()
    }

    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1'

    if (record.bound_ip !== ip) {
      await revokeFamily(record.family)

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
      now - familyStart.created.getTime() > MAX_SESSION_AGE_MS
    ) {
      await revokeFamily(record.family)
      res.cookie('refresh_token', '', getClearCookieOptions(req))

      return response.unauthorized()
    }

    const user = await db.query.users.findFirst()

    if (!user) {
      return response.unauthorized()
    }

    const accessToken = signAccessToken(user.id)
    const newRefreshToken = generateRefreshToken()

    const rotated = await rotateToken({
      oldTokenHash: record.token_hash,
      newToken: newRefreshToken,
      ip,
      family: record.family
    })

    if (!rotated) {
      await revokeFamily(record.family)
      res.cookie('refresh_token', '', getClearCookieOptions(req))

      return response.unauthorized()
    }

    res.cookie('refresh_token', newRefreshToken, getCookieOptions(req))

    return response.ok({ accessToken })
  })
