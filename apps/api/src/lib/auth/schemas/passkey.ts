import z from 'zod'

export const CREDENTIAL_DESCRIPTOR_SCHEMA = z.object({
  id: z.string(),
  type: z.string(),
  transports: z.array(z.string()).optional()
})

export const HINTS_SCHEMA = z.array(
  z.enum(['hybrid', 'security-key', 'client-device'])
)

export const PASSKEY_RESPONSE_SCHEMA = z.object({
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

export const PASSKEY_OPTIONS_SCHEMA = z.object({
  challenge: z.string(),
  rpId: z.string().optional(),
  timeout: z.number().optional(),
  userVerification: z.enum(['discouraged', 'preferred', 'required']).optional(),
  allowCredentials: z.array(CREDENTIAL_DESCRIPTOR_SCHEMA).optional(),
  hints: HINTS_SCHEMA.optional()
})
