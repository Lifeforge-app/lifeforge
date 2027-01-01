import { forgeRouter } from '@lifeforge/server-utils'
import { OAuth2Tokens, generateCodeVerifier, generateState } from 'arctic'
import z from 'zod'

import { createCache } from '@/core/functions/cache'
import { resolveOrigin } from '@/core/routes/constants/corsAllowedOrigins'
import forge from '@/lib/auth/forge'
import { twoFAService } from '@/lib/auth/services/2fa'
import { fetchUserEmail, getProvider } from '@/lib/auth/services/oauth'
import { RefreshTokenService } from '@/lib/auth/services/refreshToken'

interface PendingOAuthState {
  codeVerifier: string
  provider: string
}

const pendingStates = createCache<PendingOAuthState>('oauth-states', {
  stdTTL: 300
})

export const authorize = forge
  .query({
    description: 'Start OAuth authorization flow',
    noAuth: true,
    input: {
      query: z.object({
        provider: z.string()
      })
    },
    output: {
      OK: z.object({
        url: z.string(),
        state: z.string()
      })
    }
  })
  .callback(async ({ query: { provider }, req, response }) => {
    const origin = resolveOrigin(req)

    if (!origin) {
      return response.badRequest('Invalid origin')
    }

    const providerInstance = await getProvider(provider, origin)

    if (!providerInstance) {
      return response.badRequest('Provider not supported or not configured')
    }

    const { client, config: providerConfig } = providerInstance

    const state = generateState()
    const codeVerifier = generateCodeVerifier()

    pendingStates.set(state, {
      codeVerifier,
      provider
    })

    const url = providerConfig.pkce
      ? client.createAuthorizationURL(
          state,
          codeVerifier,
          providerConfig.scopes
        )
      : client.createAuthorizationURL(state, providerConfig.scopes)

    return response.ok({
      url: url.toString(),
      state
    })
  })

export const verify = forge
  .mutation({
    description: 'Verify OAuth authorization callback',
    noAuth: true,
    input: {
      body: z.object({
        provider: z.string(),
        code: z.string(),
        state: z.string()
      })
    },
    output: {
      OK: z.union([
        z.object({
          accessToken: z.string()
        }),
        z.object({
          state: z.literal('2fa_required'),
          tid: z.string()
        })
      ])
    }
  })
  .callback(
    async ({
      db,
      body: { provider: providerName, code, state },
      req,
      res,
      response
    }) => {
      const pending = pendingStates.get(state)

      if (!pending) {
        return response.badRequest('Invalid or expired state')
      }

      if (pending.provider !== providerName) {
        return response.badRequest('Provider mismatch')
      }

      pendingStates.del(state)

      const origin = resolveOrigin(req)

      if (!origin) {
        return response.badRequest('Invalid origin')
      }

      const result = await getProvider(providerName, origin)

      if (!result) {
        return response.badRequest('Provider not supported or not configured')
      }

      const { client, config: providerConfig } = result

      let tokens: OAuth2Tokens

      try {
        tokens = providerConfig.pkce
          ? await client.validateAuthorizationCode(code, pending.codeVerifier)
          : await client.validateAuthorizationCode(code)
      } catch {
        return response.unauthorized()
      }

      const email = await fetchUserEmail(providerName, tokens)

      if (!email) {
        return response.unauthorized()
      }

      const user = await db.query.users.findFirst({
        where: { email }
      })

      if (!user) {
        return response.unauthorized()
      }

      if (user.twoFASecret) {
        const tid = twoFAService.create2FASession(user.id)

        return response.ok({
          state: '2fa_required' as const,
          tid
        })
      }

      const accessToken = await RefreshTokenService.issueSession(req, res)

      return response.ok({ accessToken })
    }
  )

export default forgeRouter({ authorize, verify })
