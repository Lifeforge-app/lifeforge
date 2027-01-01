import { createCache } from '@/core/functions/cache'

import type { StepUpScope } from '../schemas/stepUp'

interface AttemptRecord {
  count: number
  blockedUntil: number
}

export class StepUpRateLimiter {
  private readonly failedVerifications = createCache<AttemptRecord>(
    'module-lock-verification-rate-limit',
    { stdTTL: 3600 }
  )

  private readonly MAX_VERIFICATION_ATTEMPTS = 5

  private readonly VERIFICATION_LOCKOUT_MS = 5 * 60 * 1000

  getAttemptKey(scope: StepUpScope, moduleId?: string): string {
    return scope === 'module' ? `module:${moduleId}` : 'config'
  }

  check(key: string): boolean {
    const record = this.failedVerifications.get(key)

    if (!record) return true

    if (record.blockedUntil > 0 && Date.now() < record.blockedUntil) {
      return false
    }

    return true
  }

  recordFailed(key: string): void {
    const now = Date.now()

    let record = this.failedVerifications.get(key)

    if (!record || (record.blockedUntil > 0 && now >= record.blockedUntil)) {
      record = { count: 0, blockedUntil: 0 }
    }

    record.count++

    if (record.count >= this.MAX_VERIFICATION_ATTEMPTS) {
      record.blockedUntil = now + this.VERIFICATION_LOCKOUT_MS
      record.count = 0
    }

    this.failedVerifications.set(key, record)
  }

  clear(key: string): void {
    this.failedVerifications.del(key)
  }
}

export const stepUpRateLimiter = new StepUpRateLimiter()
