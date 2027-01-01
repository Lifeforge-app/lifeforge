import z from 'zod'

import { passkeyResponseSchema } from './passkey'

export const stepUpScopeSchema = z.enum(['module', 'config'])

export type StepUpScope = z.infer<typeof stepUpScopeSchema>

const scopeFields = {
  purpose: stepUpScopeSchema,
  moduleId: z.string().min(1).optional()
}

export const stepUpBodySchema = z.discriminatedUnion('method', [
  z.object({
    ...scopeFields,
    method: z.literal('password'),
    password: z.string().min(1)
  }),
  z.object({
    ...scopeFields,
    method: z.literal('totp'),
    otp: z.string().min(1)
  }),
  z.object({
    ...scopeFields,
    method: z.literal('passkey'),
    flowId: z.string().min(1),
    response: passkeyResponseSchema
  })
])

export type StepUpBody = z.infer<typeof stepUpBodySchema>
