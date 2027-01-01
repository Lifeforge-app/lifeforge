import jwt from 'jsonwebtoken'
import crypto from 'node:crypto'

export interface AccessTokenPayload {
  sid: string
  jti: string
  iat: number
  exp: number
}

export class AccessTokenService {
  private readonly ACCESS_TOKEN_DURATION = 15 * 60 // 15 minutes in seconds

  private getJwtSecret(): string {
    const secret = process.env.JWT_SIGNING_KEY

    if (!secret) {
      throw new Error(
        'JWT_SIGNING_KEY is not set. Run `pnpm forge secrets hydrate` to generate env/.env.local.'
      )
    }

    return secret
  }

  sign(sessionId: string): string {
    return jwt.sign(
      { sid: sessionId, jti: crypto.randomUUID() },
      this.getJwtSecret(),
      {
        algorithm: 'HS512',
        expiresIn: this.ACCESS_TOKEN_DURATION
      }
    )
  }

  verify(token: string): AccessTokenPayload {
    const payload = jwt.verify(token, this.getJwtSecret(), {
      algorithms: ['HS512']
    }) as Partial<AccessTokenPayload>

    if (typeof payload.sid !== 'string' || !payload.sid) {
      throw new Error('Invalid access token payload')
    }

    return payload as AccessTokenPayload
  }
}

export const accessTokenService = new AccessTokenService()
