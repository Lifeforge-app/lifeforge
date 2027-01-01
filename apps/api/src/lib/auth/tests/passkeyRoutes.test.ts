import { eq } from 'drizzle-orm'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { setAccessToken } from '@lifeforge/api'

import { cleanupTestTokens, initAuthTests } from '@/tests/e2e-setup'
import { FORGE_API, expectNo2FA, unwrap } from '@/tests/utils'

import { db } from '../../../core/drizzle'
import { AUTH_PASSKEYS } from '../schema.drizzle'

const TEST_CREDENTIAL_ID = `test-passkey-${Date.now()}`

let email = ''
let password = ''

beforeAll(async () => {
  const creds = await initAuthTests()
  email = creds.email
  password = creds.password
}, 60000)

afterAll(async () => {
  await db
    .delete(AUTH_PASSKEYS)
    .where(eq(AUTH_PASSKEYS.credential_id, TEST_CREDENTIAL_ID))
  await cleanupTestTokens()
})

async function login() {
  const res = await FORGE_API.auth.session.login.mutateRaw(
    { emailOrUsername: email, password },
    { raw: true }
  )

  setAccessToken(expectNo2FA(unwrap(res)).accessToken)
}

describe('passkey routes', () => {
  it('requires authentication for registration options', async () => {
    setAccessToken('')

    const res = await FORGE_API.auth.passkey.register.options.mutateRaw(
      undefined,
      { raw: true }
    )

    expect(res.status).toBe(401)
  })

  it('returns registration options with a flow id', async () => {
    await login()

    const res = await FORGE_API.auth.passkey.register.options.mutateRaw(
      undefined,
      { raw: true }
    )

    expect(res.status).toBe(200)

    const data = unwrap(res)

    expect(typeof data.flowId).toBe('string')
    expect(typeof data.options.challenge).toBe('string')
    expect(data.options.authenticatorSelection?.residentKey).toBe('required')
    expect(data.options.authenticatorSelection?.userVerification).toBe(
      'required'
    )
  })

  it('lists a registered passkey', async () => {
    await login()

    await db
      .delete(AUTH_PASSKEYS)
      .where(eq(AUTH_PASSKEYS.credential_id, TEST_CREDENTIAL_ID))
    await db.insert(AUTH_PASSKEYS).values({
      credential_id: TEST_CREDENTIAL_ID,
      public_key: Buffer.from([1, 2, 3]).toString('base64url'),
      name: 'Test Passkey'
    })

    const res = await FORGE_API.auth.passkey.credentials.list.queryRaw({
      raw: true
    })

    expect(res.status).toBe(200)

    const passkeys = unwrap(res)

    expect(passkeys.some(passkey => passkey.name === 'Test Passkey')).toBe(true)
  })

  it('returns login options and rejects an unknown credential', async () => {
    const optionsRes = await FORGE_API.auth.passkey.login.options.mutateRaw(
      undefined,
      { raw: true }
    )

    expect(optionsRes.status).toBe(200)

    const optionsData = unwrap(optionsRes)

    expect(typeof optionsData.flowId).toBe('string')
    expect(typeof optionsData.options.challenge).toBe('string')

    const verifyRes = await FORGE_API.auth.passkey.login.verify.mutateRaw(
      {
        flowId: optionsData.flowId,
        response: {
          id: 'unknown-credential',
          rawId: 'unknown-credential',
          type: 'public-key',
          clientExtensionResults: {},
          response: {
            clientDataJSON: 'YQ',
            authenticatorData: 'YQ',
            signature: 'YQ'
          }
        }
      },
      { raw: true }
    )

    expect(verifyRes.status).toBe(401)
  })

  it('rejects removing a passkey with the wrong password', async () => {
    await login()

    const passkey = await db.query.authPasskeys.findFirst({
      where: { credential_id: TEST_CREDENTIAL_ID }
    })

    expect(passkey).toBeTruthy()

    const res = await FORGE_API.auth.passkey.credentials.remove.mutateRaw(
      {
        id: passkey!.id,
        password: 'WrongPassword123!'
      },
      { raw: true }
    )

    expect(res.status).toBe(400)
  })
})
