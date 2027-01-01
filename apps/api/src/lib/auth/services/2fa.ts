import { eq } from 'drizzle-orm'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import { generateSecret, verify } from 'otplib'
import { v4 } from 'uuid'

import { decrypt } from '@/core/functions/auth/encryption'
import { createCache } from '@/core/functions/cache'

import { users } from '../../user/schema.drizzle'

interface TwoFARateLimitRecord {
  count: number
  blockedUntil: number
}

export class TwoFAService {
  private readonly pendingTOTPSetups = createCache<{ secret: string }>(
    'totp-setups',
    {
      stdTTL: 300
    }
  )

  private readonly pending2FASessions = createCache<{ userId: string }>(
    '2fa-sessions',
    { stdTTL: 300 }
  )

  private readonly failedVerifications = createCache<TwoFARateLimitRecord>(
    '2fa-verification-rate-limit',
    { stdTTL: 3600 }
  )

  private readonly MAX_VERIFICATION_ATTEMPTS = 5

  private readonly VERIFICATION_LOCKOUT_MS = 5 * 60 * 1000

  private readonly MASTER_KEY = process.env.MASTER_KEY!

  createTOTPSecret(): string {
    return generateSecret({ length: 32 })
  }

  async verifyTOTP(secret: string, token: string): Promise<boolean> {
    const result = await verify({
      secret,
      token,
      epochTolerance: 30
    })

    return result.valid
  }

  async verifyTOTPForUser(
    db: PostgresJsDatabase,
    otp: string,
    userId?: string
  ): Promise<boolean | null> {
    const query = db.select({ twoFASecret: users.twoFASecret }).from(users)

    const [user] = await (
      userId ? query.where(eq(users.id, userId)) : query
    ).limit(1)

    if (!user?.twoFASecret) return null

    try {
      return await this.verifyTOTP(
        decrypt(user.twoFASecret, this.MASTER_KEY),
        otp
      )
    } catch {
      return false
    }
  }

  createTOTPSetup(secret: string): string {
    const tid = v4()

    this.pendingTOTPSetups.set(tid, { secret })

    return tid
  }

  getPendingTOTPSetup(tid: string): { secret: string } | undefined {
    return this.pendingTOTPSetups.get(tid)
  }

  clearTOTPSetup(tid: string): void {
    this.pendingTOTPSetups.del(tid)
  }

  create2FASession(userId: string): string {
    const tid = v4()

    this.pending2FASessions.set(tid, { userId })

    return tid
  }

  getPending2FASession(tid: string): { userId: string } | undefined {
    return this.pending2FASessions.get(tid)
  }

  clear2FASession(tid: string): void {
    this.pending2FASessions.del(tid)
  }

  checkRateLimit(userId: string): boolean {
    const record = this.failedVerifications.get(userId)

    if (!record) return true

    if (record.blockedUntil > 0 && Date.now() < record.blockedUntil) {
      return false
    }

    return true
  }

  recordFailedVerification(userId: string): void {
    const now = Date.now()
    let record = this.failedVerifications.get(userId)

    if (!record || (record.blockedUntil > 0 && now >= record.blockedUntil)) {
      record = { count: 0, blockedUntil: 0 }
    }

    record.count++

    if (record.count >= this.MAX_VERIFICATION_ATTEMPTS) {
      record.blockedUntil = now + this.VERIFICATION_LOCKOUT_MS
      record.count = 0
    }

    this.failedVerifications.set(userId, record)
  }

  clearRateLimit(userId: string): void {
    this.failedVerifications.del(userId)
  }
}

export const twoFAService = new TwoFAService()
