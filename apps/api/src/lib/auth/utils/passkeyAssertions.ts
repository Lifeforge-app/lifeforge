import {
  type AuthenticationResponseJSON,
  generateAuthenticationOptions,
  verifyAuthenticationResponse
} from '@simplewebauthn/server'
import { eq } from 'drizzle-orm'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import type { Request } from 'express'
import { v4 } from 'uuid'

import { createCache } from '@/core/functions/cache'
import { resolveOrigin } from '@/core/routes/constants/corsAllowedOrigins'

import { AUTH_PASSKEYS } from '../schema.drizzle'

interface PendingAssertionChallenge {
  challenge: string
  origin: string
  rpID: string
}

export class PasskeyAssertionService {
  private static readonly PENDING_ASSERTION_CHALLENGES =
    createCache<PendingAssertionChallenge>('passkey-assertion-challenges', {
      stdTTL: 300
    })

  constructor(private readonly DB: PostgresJsDatabase) {}

  async listCredentials() {
    const passkeys = await this.DB.select({
      credentialId: AUTH_PASSKEYS.credential_id,
      name: AUTH_PASSKEYS.name,
      transports: AUTH_PASSKEYS.transports
    }).from(AUTH_PASSKEYS)

    return passkeys.map(passkey => ({
      credentialId: passkey.credentialId,
      name: passkey.name,
      transports: passkey.transports
    }))
  }

  async createAssertionOptions(req: Request, credentialIds?: string[]) {
    const origin = resolveOrigin(req)

    if (!origin) {
      throw new Error('No allowed origin is configured')
    }

    const rpID = new URL(origin).hostname

    const options = await generateAuthenticationOptions({
      rpID,
      timeout: 60000,
      userVerification: 'required',
      ...(credentialIds && credentialIds.length > 0
        ? {
            allowCredentials: credentialIds.map(id => ({ id }))
          }
        : {})
    })

    const flowId = v4()

    PasskeyAssertionService.PENDING_ASSERTION_CHALLENGES.set(flowId, {
      challenge: options.challenge,
      origin,
      rpID
    })

    return {
      flowId,
      options: options as unknown as Record<string, unknown>
    }
  }

  async verifyAssertion(flowId: string, response: unknown) {
    const pending =
      PasskeyAssertionService.PENDING_ASSERTION_CHALLENGES.get(flowId)

    if (!pending) return null

    PasskeyAssertionService.PENDING_ASSERTION_CHALLENGES.del(flowId)

    const authenticationResponse = response as AuthenticationResponseJSON

    const [passkey] = await this.DB.select()
      .from(AUTH_PASSKEYS)
      .where(eq(AUTH_PASSKEYS.credential_id, authenticationResponse.id))
      .limit(1)

    if (!passkey) return null

    try {
      const verified = await verifyAuthenticationResponse({
        response: authenticationResponse,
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

      if (!verified.verified) return null

      await this.DB.update(AUTH_PASSKEYS)
        .set({
          counter: verified.authenticationInfo.newCounter,
          backed_up: verified.authenticationInfo.credentialBackedUp,
          device_type: verified.authenticationInfo.credentialDeviceType,
          last_used_at: new Date(),
          updated: new Date()
        })
        .where(eq(AUTH_PASSKEYS.id, passkey.id))

      return {
        credentialId: verified.authenticationInfo.credentialID,
        userVerified: verified.authenticationInfo.userVerified
      }
    } catch {
      return null
    }
  }
}
