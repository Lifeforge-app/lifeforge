import { generateSecret, verify } from 'otplib'
import { v4 } from 'uuid'

import { createCache } from '@/core/functions/cache'

export const PENDING_TOTP_SETUPS = createCache<{ secret: string }>(
  'totp-setups',
  {
    stdTTL: 300
  }
)

export const PENDING_2FA_SESSIONS = createCache<{ userId: string }>(
  '2fa-sessions',
  { stdTTL: 300 }
)

interface TwoFARateLimitRecord {
  count: number
  blockedUntil: number
}

const FAILED_VERIFICATIONS = createCache<TwoFARateLimitRecord>(
  '2fa-verification-rate-limit',
  { stdTTL: 3600 }
)

const MAX_VERIFICATION_ATTEMPTS = 5
const VERIFICATION_LOCKOUT_MS = 5 * 60 * 1000

export function check2FAVerificationRateLimit(userId: string): boolean {
  const record = FAILED_VERIFICATIONS.get(userId)

  if (!record) return true

  if (record.blockedUntil > 0 && Date.now() < record.blockedUntil) {
    return false
  }

  return true
}

export function recordFailed2FAVerification(userId: string): void {
  const now = Date.now()
  let record = FAILED_VERIFICATIONS.get(userId)

  if (!record || (record.blockedUntil > 0 && now >= record.blockedUntil)) {
    record = { count: 0, blockedUntil: 0 }
  }

  record.count++

  if (record.count >= MAX_VERIFICATION_ATTEMPTS) {
    record.blockedUntil = now + VERIFICATION_LOCKOUT_MS
    record.count = 0
  }

  FAILED_VERIFICATIONS.set(userId, record)
}

export function clear2FAVerificationRateLimit(userId: string): void {
  FAILED_VERIFICATIONS.del(userId)
}

export function createTOTPSecret(): string {
  return generateSecret({ length: 32 })
}

export async function verifyTOTP(
  secret: string,
  token: string
): Promise<boolean> {
  const result = await verify({
    secret,
    token,
    epochTolerance: 30
  })

  return result.valid
}

export async function create2FASession(userId: string): Promise<string> {
  const tid = v4()

  PENDING_2FA_SESSIONS.set(tid, { userId })

  return tid
}
