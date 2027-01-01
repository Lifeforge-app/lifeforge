import { generateSecret, verify } from 'otplib'
import { v4 } from 'uuid'

import { createCache } from '@/core/functions/cache'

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
