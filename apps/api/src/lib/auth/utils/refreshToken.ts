import { and, eq, lt } from 'drizzle-orm'
import type { Request, Response } from 'express'
import crypto from 'node:crypto'

import { db } from '../../../core/drizzle'
import { getCookieOptions } from '../constants/cookie'
import { AUTH_REFRESH_TOKENS } from '../schema.drizzle'
import { signAccessToken } from './accessToken'

export class RefreshTokenService {
  private static readonly REFRESH_TOKEN_BYTES = 64

  private static readonly REFRESH_TOKEN_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000 // 7 days

  static readonly MAX_SESSION_AGE_MS = 60 * 24 * 60 * 60 * 1000 // 60 days

  private static hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex')
  }

  static generateRefreshToken(): string {
    return crypto
      .randomBytes(RefreshTokenService.REFRESH_TOKEN_BYTES)
      .toString('base64url')
  }

  static async issueSession(req: Request, res: Response): Promise<string> {
    const ip = req.ip || req.socket.remoteAddress || '127.0.0.1'

    const refreshToken = RefreshTokenService.generateRefreshToken()
    const family = crypto.randomUUID()
    const accessToken = signAccessToken(family)

    await RefreshTokenService.storeRefreshToken({
      token: refreshToken,
      family,
      ip
    })

    res.cookie('refresh_token', refreshToken, getCookieOptions(req))

    return accessToken
  }

  static async storeRefreshToken(params: {
    token: string
    family: string
    ip: string
  }): Promise<void> {
    const expiresAt = new Date(
      Date.now() + RefreshTokenService.REFRESH_TOKEN_EXPIRY_MS
    )

    await db.insert(AUTH_REFRESH_TOKENS).values({
      token_hash: RefreshTokenService.hashToken(params.token),
      family: params.family,
      bound_ip: params.ip,
      last_ip: params.ip,
      expires_at: expiresAt,
      revoked: false,
      last_used_at: new Date()
    })
  }

  static async findToken(
    token: string
  ): Promise<typeof AUTH_REFRESH_TOKENS.$inferSelect | null> {
    const tokenHash = RefreshTokenService.hashToken(token)

    const record = await db.query.authRefreshTokens.findFirst({
      where: { token_hash: tokenHash }
    })

    return record ?? null
  }

  static async rotateToken(params: {
    oldTokenHash: string
    newToken: string
    ip: string
    family: string
  }): Promise<boolean> {
    return db.transaction(async tx => {
      const [claimed] = await tx
        .update(AUTH_REFRESH_TOKENS)
        .set({
          revoked: true,
          last_used_at: new Date(),
          last_ip: params.ip,
          updated: new Date()
        })
        .where(
          and(
            eq(AUTH_REFRESH_TOKENS.token_hash, params.oldTokenHash),
            eq(AUTH_REFRESH_TOKENS.revoked, false)
          )
        )
        .returning({ id: AUTH_REFRESH_TOKENS.id })

      if (!claimed) return false

      const expiresAt = new Date(
        Date.now() + RefreshTokenService.REFRESH_TOKEN_EXPIRY_MS
      )

      await tx.insert(AUTH_REFRESH_TOKENS).values({
        token_hash: RefreshTokenService.hashToken(params.newToken),
        family: params.family,
        bound_ip: params.ip,
        last_ip: params.ip,
        expires_at: expiresAt,
        revoked: false,
        last_used_at: new Date()
      })

      return true
    })
  }

  static async revokeFamily(family: string): Promise<void> {
    await db
      .update(AUTH_REFRESH_TOKENS)
      .set({ revoked: true, updated: new Date() })
      .where(eq(AUTH_REFRESH_TOKENS.family, family))
  }

  static async cleanupExpired(): Promise<void> {
    const now = new Date()

    await db
      .update(AUTH_REFRESH_TOKENS)
      .set({ revoked: true, updated: new Date() })
      .where(
        and(
          lt(AUTH_REFRESH_TOKENS.expires_at, now),
          eq(AUTH_REFRESH_TOKENS.revoked, false)
        )
      )
  }
}
