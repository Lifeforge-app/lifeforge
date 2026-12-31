import { OAuth2Tokens } from 'arctic'

import { decrypt } from '@/core/functions/auth/encryption'

import { db } from '../../../core/drizzle'
import {
  OAUTH_PROVIDER_CONFIGS,
  type OAuthClient,
  ProviderConfig
} from '../constants/oauth_providers'

const MASTER_KEY = process.env.MASTER_KEY!

export async function getProvider(
  providerName: string,
  origin: string
): Promise<{
  client: OAuthClient
  redirectUri: string
  config: ProviderConfig
} | null> {
  const record = await db.query.authOAuthProviders.findFirst({
    where: {
      provider: providerName,
      enabled: true
    }
  })

  if (!record || !record.client_id || !record.client_secret) {
    return null
  }

  let clientId: string
  let clientSecret: string

  try {
    clientId = decrypt(record.client_id, MASTER_KEY)

    clientSecret = decrypt(record.client_secret, MASTER_KEY)
  } catch {
    return null
  }

  const providerConfig = OAUTH_PROVIDER_CONFIGS[record.provider]

  if (!providerConfig) {
    return null
  }

  const redirectUri = `${origin}/auth`

  return {
    client: new providerConfig.client(clientId, clientSecret, redirectUri),
    redirectUri,
    config: providerConfig
  }
}

export async function fetchUserEmail(
  provider: string,
  tokens: OAuth2Tokens
): Promise<string | null> {
  const config = OAUTH_PROVIDER_CONFIGS[provider]

  if (!config) return null

  if (config.emailStrategy === 'id_token') {
    const idToken = tokens.idToken()
    const payloadSegment = idToken.split('.')[1]

    if (!payloadSegment) return null

    const payload = JSON.parse(
      Buffer.from(payloadSegment, 'base64').toString('utf-8')
    )

    if (payload.email_verified !== true) return null

    return payload.email || null
  }

  if (!config.userinfoUrl || !config.extractEmail) return null

  const accessToken = tokens.accessToken()
  const res = await fetch(config.userinfoUrl, {
    headers: { Authorization: `Bearer ${accessToken}` }
  })

  if (!res.ok) return null

  const data = await res.json()

  return config.extractEmail(data)
}
