import { forgeRouter } from '@lifeforge/server-utils'
import z from 'zod'

import forge from '../../forge'
import {
  passkeyOptionsSchema,
  passkeyResponseSchema
} from '../../schemas/passkey'
import { loginRateLimiter } from '../../services/loginRateLimiter'
import { PasskeyAssertionService } from '../../services/passkeyAssertions'
import { RefreshTokenService } from '../../services/refreshToken'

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
        options: passkeyOptionsSchema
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
        options: options as z.infer<typeof passkeyOptionsSchema>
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
        response: passkeyResponseSchema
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

      if (!loginRateLimiter.check(ip)) {
        return response.tooManyRequests()
      }

      const verified = await new PasskeyAssertionService(db).verifyAssertion(
        flowId,
        authenticationResponse
      )

      if (!verified) {
        loginRateLimiter.recordFailed(ip)

        return response.unauthorized()
      }

      const user = await db.query.users.findFirst()

      if (!user) {
        loginRateLimiter.recordFailed(ip)

        return response.unauthorized()
      }

      loginRateLimiter.clear(ip)

      const accessToken = await RefreshTokenService.issueSession(req, res)

      return response.ok({ accessToken })
    }
  )

export default forgeRouter({ available, options, verify })
