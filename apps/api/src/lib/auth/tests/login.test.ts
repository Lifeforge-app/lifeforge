import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { setAccessToken } from '@lifeforge/api'

import { cleanupTestTokens, initAuthTests } from '@/tests/e2e-setup'
import { FORGE_API, expectNo2FA, extractCookies, unwrap } from '@/tests/utils'

let email = ''
let password = ''

beforeAll(async () => {
  const creds = await initAuthTests()
  email = creds.email
  password = creds.password
}, 60000)

function creds() {
  return { emailOrUsername: email, password }
}

afterAll(cleanupTestTokens)

describe('POST /auth/login', () => {
  it('returns 200, accessToken and sets cookie for valid credentials', async () => {
    const res = await FORGE_API.auth.session.login.mutateRaw(creds(), {
      raw: true
    })
    const data = expectNo2FA(unwrap(res))

    expect(res.status).toBe(200)
    expect(data).toHaveProperty('accessToken')
    expect(typeof data.accessToken).toBe('string')
    expect(data.accessToken.length).toBeGreaterThan(0)

    const cookies = extractCookies(res.headers['set-cookie'])
    expect(cookies).toBeTruthy()
    expect(cookies).toContain('refresh_token=')
  })

  it('returns the correct user data via /user/me after login', async () => {
    const login = await FORGE_API.auth.session.login.mutateRaw(creds(), {
      raw: true
    })
    setAccessToken(expectNo2FA(unwrap(login)).accessToken)

    const meRes = await FORGE_API.user.me.queryRaw({ raw: true })
    const meData = unwrap(meRes)

    expect(meRes.status).toBe(200)
    expect(meData.userData).toMatchObject({
      identity: {
        email,
        username: (meData as any).userData.identity.username,
        name: (meData as any).userData.identity.name
      }
    })
  })

  it('returns 401 for wrong email', async () => {
    const res = await FORGE_API.auth.session.login.mutateRaw(
      { emailOrUsername: 'wrong@lifeforge.test', password },
      { raw: true }
    )

    expect(res.status).toBe(401)
    expect((res.data as any).state).toBe('error')
  })

  it('returns 401 for wrong password', async () => {
    const res = await FORGE_API.auth.session.login.mutateRaw(
      { emailOrUsername: email, password: 'WrongPass999!' },
      { raw: true }
    )

    expect(res.status).toBe(401)
    expect((res.data as any).state).toBe('error')
  })

  it('returns 401 for non-existent user', async () => {
    const res = await FORGE_API.auth.session.login.mutateRaw(
      { emailOrUsername: 'no-such-user@lifeforge.test', password },
      { raw: true }
    )

    expect(res.status).toBe(401)
  })

  it('returns 400 for missing email field', async () => {
    const res = await FORGE_API.auth.session.login.mutateRaw(
      { password } as any,
      {
        raw: true
      }
    )

    expect(res.status).toBe(400)
  })

  it('returns 400 for missing password field', async () => {
    const res = await FORGE_API.auth.session.login.mutateRaw({ email } as any, {
      raw: true
    })

    expect(res.status).toBe(400)
  })

  it('returns 400 for empty email (min length 1)', async () => {
    const res = await FORGE_API.auth.session.login.mutateRaw(
      { emailOrUsername: '', password },
      { raw: true }
    )

    expect(res.status).toBe(400)
  })

  it('returns 400 for empty password (min length 1)', async () => {
    const res = await FORGE_API.auth.session.login.mutateRaw(
      { emailOrUsername: email, password: '' },
      { raw: true }
    )

    expect(res.status).toBe(400)
  })

  it('returns 400 for invalid email format', async () => {
    const res = await FORGE_API.auth.session.login.mutateRaw(
      { emailOrUsername: 'not-an-email', password },
      { raw: true }
    )

    expect(res.status).toBe(400)
  })

  it('returns 400 for SQL injection in email (invalid format)', async () => {
    const res = await FORGE_API.auth.session.login.mutateRaw(
      { emailOrUsername: "' OR 1=1 --", password },
      { raw: true }
    )

    expect(res.status).toBe(400)
  })

  it('multiple logins produce independently valid tokens', async () => {
    const login1 = await FORGE_API.auth.session.login.mutateRaw(creds(), {
      raw: true
    })
    const login2 = await FORGE_API.auth.session.login.mutateRaw(creds(), {
      raw: true
    })

    setAccessToken(expectNo2FA(unwrap(login1)).accessToken)
    const me1 = await FORGE_API.user.me.queryRaw({ raw: true })

    setAccessToken(expectNo2FA(unwrap(login2)).accessToken)
    const me2 = await FORGE_API.user.me.queryRaw({ raw: true })

    expect(me1.status).toBe(200)
    expect(me2.status).toBe(200)
  })

  it('access token is a valid JWT (three dot-separated segments)', async () => {
    const res = await FORGE_API.auth.session.login.mutateRaw(creds(), {
      raw: true
    })
    const token = expectNo2FA(unwrap(res)).accessToken
    const segments = token.split('.')

    expect(segments.length).toBe(3)

    const [headerSegment, payloadSegment] = segments

    if (!headerSegment || !payloadSegment) {
      throw new Error('Expected a three-segment JWT')
    }

    expect(() => JSON.parse(atob(headerSegment))).not.toThrow()
    expect(() => JSON.parse(atob(payloadSegment))).not.toThrow()
  })

  it('cookie has httpOnly, SameSite=Lax, Path=/ in development', async () => {
    const res = await FORGE_API.auth.session.login.mutateRaw(creds(), {
      raw: true
    })
    const cookieHeader = res.headers['set-cookie']
    const setCookie = Array.isArray(cookieHeader)
      ? (cookieHeader[0] ?? '')
      : (cookieHeader ?? '')

    expect(setCookie.toLowerCase()).toContain('httponly')
    expect(setCookie.toLowerCase()).toContain('samesite=lax')
    expect(setCookie).toContain('Path=/;')
    expect(setCookie).toContain('refresh_token=')
  })
})
