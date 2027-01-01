import z from 'zod'

import { getClearCookieOptions } from '../constants/cookie'
import forge from '../forge'
import { RefreshTokenService } from '../utils/refreshToken'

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
