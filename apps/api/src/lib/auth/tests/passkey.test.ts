import type { Request } from 'express'
import { beforeEach, describe, expect, it, vi } from 'vitest'

function createRequest(headers: Record<string, string>): Request {
  return { headers } as unknown as Request
}

describe('resolveOrigin', () => {
  beforeEach(() => {
    vi.resetModules()
  })

  it('returns the request origin when it is allowed', async () => {
    vi.stubEnv('CORS_ALLOWED_ORIGINS', 'https://lifeforge.example.com')

    const { resolveOrigin } =
      await import('@/core/routes/constants/corsAllowedOrigins')

    expect(
      resolveOrigin(createRequest({ origin: 'https://lifeforge.example.com' }))
    ).toBe('https://lifeforge.example.com')
  })

  it('rejects an origin that is not allowed', async () => {
    vi.stubEnv('CORS_ALLOWED_ORIGINS', 'https://lifeforge.example.com')

    const { resolveOrigin } =
      await import('@/core/routes/constants/corsAllowedOrigins')

    expect(
      resolveOrigin(createRequest({ origin: 'https://evil.example.com' }))
    ).toBeNull()
  })

  it('rejects a request without an origin header', async () => {
    vi.stubEnv('CORS_ALLOWED_ORIGINS', 'https://lifeforge.example.com')

    const { resolveOrigin } =
      await import('@/core/routes/constants/corsAllowedOrigins')

    expect(resolveOrigin(createRequest({}))).toBeNull()
  })

  it('returns null when no allowed origins are configured', async () => {
    vi.stubEnv('CORS_ALLOWED_ORIGINS', '')

    const { resolveOrigin } =
      await import('@/core/routes/constants/corsAllowedOrigins')

    expect(
      resolveOrigin(createRequest({ origin: 'https://lifeforge.example.com' }))
    ).toBeNull()
  })
})
