import jwt from 'jsonwebtoken'
import crypto from 'node:crypto'

function getJwtSecret(): string {
  const secret = process.env.JWT_SIGNING_KEY

  if (!secret) {
    throw new Error(
      'JWT_SIGNING_KEY is not set. Run `pnpm forge secrets hydrate` to generate env/.env.local.'
    )
  }

  return secret
}

export const ACCESS_TOKEN_DURATION = 15 * 60 // 15 minutes in seconds

export interface AccessTokenPayload {
  sid: string
  jti: string
  iat: number
  exp: number
}

export function signAccessToken(sessionId: string): string {
  return jwt.sign({ sid: sessionId, jti: crypto.randomUUID() }, getJwtSecret(), {
    algorithm: 'HS512',
    expiresIn: ACCESS_TOKEN_DURATION
  })
}

export function verifyAccessToken(token: string): AccessTokenPayload {
  const payload = jwt.verify(token, getJwtSecret(), {
    algorithms: ['HS512']
  }) as Partial<AccessTokenPayload>

  if (typeof payload.sid !== 'string' || !payload.sid) {
    throw new Error('Invalid access token payload')
  }

  return payload as AccessTokenPayload
}
