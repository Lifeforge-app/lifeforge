import {
  type AuthenticationResponseJSON,
  generateAuthenticationOptions,
  verifyAuthenticationResponse
} from '@simplewebauthn/server'
import { eq } from 'drizzle-orm'
import { v4 } from 'uuid'
import z from 'zod'

import { createCache } from '@/core/functions/cache'
import { resolveOrigin } from '@/core/routes/constants/corsAllowedOrigins'

import forge from '../../forge'
import { authPasskeys } from '../../schema.drizzle'
import {
  checkLoginRateLimit,
  clearLoginRateLimit,
  recordFailedLogin
} from '../../utils/loginRateLimiter'
import { issueSession } from '../../utils/session'

interface PendingLoginChallenge {
  challenge: string
  origin: string
  rpID: string
}

const pendingLoginChallenges = createCache<PendingLoginChallenge>(
  'passkey-login-challenges',
  {
    stdTTL: 300
  }
)

const authenticationResponseSchema = z.object({
  id: z.string().min(1),
  rawId: z.string().min(1),
  type: z.literal('public-key'),
  authenticatorAttachment: z.string().optional(),
  clientExtensionResults: z.unknown(),
  response: z.object({
    clientDataJSON: z.string().min(1),
    authenticatorData: z.string().min(1),
    signature: z.string().min(1),
    userHandle: z.string().optional()
  })
})

const credentialDescriptorSchema = z.object({
  id: z.string(),
  type: z.string(),
  transports: z.array(z.string()).optional()
})

const hintsSchema = z.array(z.enum(['hybrid', 'security-key', 'client-device']))

const authenticationOptionsSchema = z.object({
  challenge: z.string(),
  rpId: z.string().optional(),
  timeout: z.number().optional(),
  userVerification: z.enum(['discouraged', 'preferred', 'required']).optional(),
  allowCredentials: z.array(credentialDescriptorSchema).optional(),
  hints: hintsSchema.optional()
})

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
        options: authenticationOptionsSchema
      })
    }
  })
  .callback(async ({ db, req, response }) => {
    const origin = resolveOrigin(req)

    if (!origin) {
      return response.badRequest('No allowed origin is configured')
    }

    const passkeyCount = await db.query.authPasskeys.findMany({
      columns: { id: true }
    })

    if (passkeyCount.length === 0) {
      return response.badRequest('No passkeys registered')
    }

    const rpID = new URL(origin).hostname

    const authenticationOptions = await generateAuthenticationOptions({
      rpID,
      timeout: 60000,
      userVerification: 'required'
    })

    const flowId = v4()

    pendingLoginChallenges.set(flowId, {
      challenge: authenticationOptions.challenge,
      origin,
      rpID
    })

    return response.ok({ flowId, options: authenticationOptions })
  })

export const verify = forge
  .mutation({
    description: 'Authenticate with a passkey',
    noAuth: true,
    input: {
      body: z.object({
        flowId: z.string().min(1),
        response: authenticationResponseSchema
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

      const pending = pendingLoginChallenges.get(flowId)

      if (!pending) {
        recordFailedLogin(ip)

        return response.unauthorized()
      }

      pendingLoginChallenges.del(flowId)

      const passkey = await db.query.authPasskeys.findFirst({
        where: { credential_id: authenticationResponse.id }
      })

      if (!passkey) {
        recordFailedLogin(ip)

        return response.unauthorized()
      }

      let verifiedAuthentication

      try {
        verifiedAuthentication = await verifyAuthenticationResponse({
          response:
            authenticationResponse as unknown as AuthenticationResponseJSON,
          expectedChallenge: pending.challenge,
          expectedOrigin: pending.origin,
          expectedRPID: pending.rpID,
          requireUserVerification: true,
          credential: {
            id: passkey.credential_id,
            publicKey: new Uint8Array(
              Buffer.from(passkey.public_key, 'base64url')
            ),
            counter: passkey.counter,
            transports: passkey.transports
          }
        })
      } catch {
        recordFailedLogin(ip)

        return response.unauthorized()
      }

      if (!verifiedAuthentication.verified) {
        recordFailedLogin(ip)

        return response.unauthorized()
      }

      const user = await db.query.users.findFirst()

      if (!user) {
        recordFailedLogin(ip)

        return response.unauthorized()
      }

      const { authenticationInfo } = verifiedAuthentication

      await db
        .update(authPasskeys)
        .set({
          counter: authenticationInfo.newCounter,
          backed_up: authenticationInfo.credentialBackedUp,
          device_type: authenticationInfo.credentialDeviceType,
          last_used_at: new Date(),
          updated: new Date()
        })
        .where(eq(authPasskeys.id, passkey.id))

      clearLoginRateLimit(ip)

      const accessToken = await issueSession(user.id, req, res)

      return response.ok({ accessToken })
    }
  )
