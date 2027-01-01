import {
  type RegistrationResponseJSON,
  generateRegistrationOptions,
  verifyRegistrationResponse
} from '@simplewebauthn/server'
import { v4 } from 'uuid'
import z from 'zod'

import { forgeRouter } from '@lifeforge/server-utils'

import { createCache } from '@/core/functions/cache'
import { resolveOrigin } from '@/core/routes/constants/corsAllowedOrigins'

import forge from '../../forge'
import { AUTH_PASSKEYS } from '../../schema.drizzle'
import {
  CREDENTIAL_DESCRIPTOR_SCHEMA,
  HINTS_SCHEMA
} from '../../schemas/passkey'

interface PendingRegistrationChallenge {
  challenge: string
  origin: string
  rpID: string
}

const PENDING_REGISTRATION_CHALLENGES =
  createCache<PendingRegistrationChallenge>('passkey-registration-challenges', {
    stdTTL: 300
  })

const REGISTRATION_RESPONSE_SCHEMA = z.object({
  id: z.string().min(1),
  rawId: z.string().min(1),
  type: z.literal('public-key'),
  authenticatorAttachment: z.string().optional(),
  clientExtensionResults: z.unknown(),
  response: z.object({
    clientDataJSON: z.string().min(1),
    attestationObject: z.string().min(1),
    authenticatorData: z.string().optional(),
    transports: z.array(z.string()).optional(),
    publicKeyAlgorithm: z.number().optional(),
    publicKey: z.string().optional()
  })
})

const REGISTRATION_OPTIONS_SCHEMA = z.object({
  rp: z.object({
    name: z.string(),
    id: z.string().optional()
  }),
  user: z.object({
    id: z.string(),
    name: z.string(),
    displayName: z.string()
  }),
  challenge: z.string(),
  pubKeyCredParams: z.array(
    z.object({
      alg: z.number(),
      type: z.literal('public-key')
    })
  ),
  timeout: z.number().optional(),
  attestation: z.enum(['direct', 'enterprise', 'indirect', 'none']).optional(),
  authenticatorSelection: z
    .object({
      authenticatorAttachment: z
        .enum(['cross-platform', 'platform'])
        .optional(),
      residentKey: z.enum(['discouraged', 'preferred', 'required']).optional(),
      requireResidentKey: z.boolean().optional(),
      userVerification: z
        .enum(['discouraged', 'preferred', 'required'])
        .optional()
    })
    .optional(),
  excludeCredentials: z.array(CREDENTIAL_DESCRIPTOR_SCHEMA).optional(),
  hints: HINTS_SCHEMA.optional(),
  extensions: z.record(z.string(), z.unknown()).optional()
})

export const options = forge
  .mutation({
    description: 'Generate passkey registration options',
    input: {},
    output: {
      OK: z.object({
        flowId: z.string(),
        options: REGISTRATION_OPTIONS_SCHEMA
      })
    }
  })
  .callback(async ({ db, req, response }) => {
    const origin = resolveOrigin(req)

    if (!origin) {
      return response.badRequest('No allowed origin is configured')
    }

    const user = await db.query.users.findFirst()

    if (!user) {
      return response.unauthorized()
    }

    const existingPasskeys = await db.query.authPasskeys.findMany()

    const rpID = new URL(origin).hostname

    const registrationOptions = await generateRegistrationOptions({
      rpName: 'LifeForge',
      rpID,
      userName: user.email,
      userID: new TextEncoder().encode(user.id),
      userDisplayName: user.name || user.username,
      timeout: 60000,
      attestationType: 'none',
      excludeCredentials: existingPasskeys.map(passkey => ({
        id: passkey.credential_id,
        transports: passkey.transports
      })),
      authenticatorSelection: {
        residentKey: 'required',
        userVerification: 'required'
      },
      extensions: {
        prf: {}
      }
    })

    const flowId = v4()

    PENDING_REGISTRATION_CHALLENGES.set(flowId, {
      challenge: registrationOptions.challenge,
      origin,
      rpID
    })

    return response.ok({
      flowId,
      options: registrationOptions as unknown as z.infer<
        typeof REGISTRATION_OPTIONS_SCHEMA
      >
    })
  })

export const verify = forge
  .mutation({
    description: 'Verify and store a new passkey',
    input: {
      body: z.object({
        flowId: z.string().min(1),
        name: z.string().trim().min(1).max(100),
        response: REGISTRATION_RESPONSE_SCHEMA
      })
    },
    output: {
      OK: z.object({
        id: z.string(),
        name: z.string()
      })
    }
  })
  .callback(
    async ({
      db,
      body: { flowId, name, response: registrationResponse },
      response
    }) => {
      const user = await db.query.users.findFirst()

      if (!user) {
        return response.unauthorized()
      }

      const pending = PENDING_REGISTRATION_CHALLENGES.get(flowId)

      if (!pending) {
        return response.badRequest('Passkey registration session expired')
      }

      PENDING_REGISTRATION_CHALLENGES.del(flowId)

      let verifiedRegistration

      try {
        verifiedRegistration = await verifyRegistrationResponse({
          response: registrationResponse as unknown as RegistrationResponseJSON,
          expectedChallenge: pending.challenge,
          expectedOrigin: pending.origin,
          expectedRPID: pending.rpID,
          requireUserVerification: true
        })
      } catch {
        return response.badRequest('Passkey verification failed')
      }

      if (!verifiedRegistration.verified) {
        return response.badRequest('Passkey verification failed')
      }

      const { credential, credentialDeviceType, credentialBackedUp } =
        verifiedRegistration.registrationInfo

      const inserted = await db
        .insert(AUTH_PASSKEYS)
        .values({
          credential_id: credential.id,
          public_key: Buffer.from(credential.publicKey).toString('base64url'),
          counter: credential.counter,
          transports: registrationResponse.response.transports ?? [],
          name,
          device_type: credentialDeviceType,
          backed_up: credentialBackedUp
        })
        .onConflictDoNothing({ target: AUTH_PASSKEYS.credential_id })
        .returning({ id: AUTH_PASSKEYS.id })

      const insertedPasskey = inserted[0]

      if (!insertedPasskey) {
        return response.badRequest('This passkey is already registered')
      }

      return response.ok({
        id: insertedPasskey.id,
        name
      })
    }
  )

export default forgeRouter({ options, verify })
