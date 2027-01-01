import { createCache } from '@/core/functions/cache'

interface AttemptRecord {
  count: number
  blockedUntil: number
}

export class LoginRateLimiter {
  private readonly cache = createCache<AttemptRecord>('login-rate-limiter', {
    stdTTL: 3600
  })

  private readonly thresholds = [
    { maxAttempts: 3, cooldownMs: 0 },
    { maxAttempts: 6, cooldownMs: 5_000 },
    { maxAttempts: 9, cooldownMs: 30_000 },
    { maxAttempts: Infinity, cooldownMs: 300_000 }
  ]

  private getCooldown(count: number): number {
    for (const tier of this.thresholds) {
      if (count <= tier.maxAttempts) return tier.cooldownMs
    }

    return 300_000
  }

  check(ip: string): boolean {
    const record = this.cache.get(ip)

    if (!record) return true

    if (record.blockedUntil > 0 && Date.now() < record.blockedUntil) {
      return false
    }

    return true
  }

  recordFailed(ip: string): void {
    const record = this.cache.get(ip) || { count: 0, blockedUntil: 0 }

    record.count++

    const cooldown = this.getCooldown(record.count)

    record.blockedUntil = cooldown > 0 ? Date.now() + cooldown : 0

    this.cache.set(ip, record)
  }

  clear(ip: string): void {
    this.cache.del(ip)
  }
}

export const loginRateLimiter = new LoginRateLimiter()
