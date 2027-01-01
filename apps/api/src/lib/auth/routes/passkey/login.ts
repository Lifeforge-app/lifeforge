import z from 'zod'

import { forgeRouter } from '@lifeforge/server-utils'

import forge from '../../forge'
import {
  PASSKEY_OPTIONS_SCHEMA,
  PASSKEY_RESPONSE_SCHEMA
} from '../../schemas/passkey'
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  recordFailedLogin
} from '../../utils/loginRateLimiter'
import { PasskeyAssertionService } from '../../utils/passkeyAssertions'
import { RefreshTokenService } from '../../utils/refreshToken'

export const available = forge
  .query({
    description: 'Check whether any passkeys are registered',
    noAuth: true,
    input: {},
    output: {
      OK: z.boolean()
    }
  })
  .callback(async ({ db, response }) => {
    const passkey = await db.query.authPasskeys.findFirst({
      columns: { id: true }
    })

    return response.ok(Boolean(passkey))
  })

export const options = forge
  .mutation({
    description: 'Generate passkey login options',
    noAuth: true,
    input: {},
    output: {
      OK: z.object({
        flowId: z.string(),
        options: PASSKEY_OPTIONS_SCHEMA
      })
    }
  })
  .callback(async ({ db, req, response }) => {
    const passkeyService = new PasskeyAssertionService(db)

    if ((await passkeyService.listCredentials()).length === 0) {
      return response.badRequest('No passkeys registered')
    }

    try {
      const { flowId, options } =
        await passkeyService.createAssertionOptions(req)

      return response.ok({
        flowId,
        options: options as z.infer<typeof PASSKEY_OPTIONS_SCHEMA>
      })
    } catch {
      return response.badRequest('No allowed origin is configured')
    }
  })

export const verify = forge
  .mutation({
    description: 'Authenticate with a passkey',
    noAuth: true,
    input: {
      body: z.object({
        flowId: z.string().min(1),
        response: PASSKEY_RESPONSE_SCHEMA
      })
    },
    output: {
      OK: z.object({
        accessToken: z.string()
      })
    }
  })
  .callback(
    async ({
      db,
      body: { flowId, response: authenticationResponse },
      req,
      res,
      response
    }) => {
      const ip = req.ip || req.socket.remoteAddress || '127.0.0.1'

      if (!checkLoginRateLimit(ip)) {
        return response.unauthorized()
      }

      const verified = await new PasskeyAssertionService(db).verifyAssertion(
        flowId,
        authenticationResponse
      )

      if (!verified) {
        recordFailedLogin(ip)

        return response.unauthorized()
      }

      const user = await db.query.users.findFirst()

      if (!user) {
        recordFailedLogin(ip)

        return response.unauthorized()
      }

      clearLoginRateLimit(ip)

      const accessToken = await RefreshTokenService.issueSession(req, res)

      return response.ok({ accessToken })
    }
  )

export default forgeRouter({ available, options, verify })
