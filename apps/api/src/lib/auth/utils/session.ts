import type { Request, Response } from 'express'

import { getCookieOptions } from '../constants/cookie'
import { storeRefreshToken } from './refreshTokenStore'
import { generateFamily, generateRefreshToken, signAccessToken } from './tokens'

export async function issueSession(
  userId: string,
  req: Request,
  res: Response
): Promise<string> {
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

  return accessToken
}
