import { startAuthentication } from '@simplewebauthn/browser'
import { useTranslation } from 'react-i18next'
import z from 'zod'

import forgeAPI from '@/core/utils/forgeAPI'

import type { StepUpMethod } from './useAvailableMethods'

export function useVerify({
  activeMethod,
  purpose,
  moduleId,
  onVerified
}: {
  activeMethod: StepUpMethod
  purpose: 'module' | 'config'
  moduleId?: string
  onVerified: () => Promise<void> | void
}) {
  const { t } = useTranslation('common.module-lock')

  const stepUpSchema = z.discriminatedUnion('method', [
    z.object({
      method: z.literal('password'),
      credential: z.string().trim().min(1, t('errors.missingCredentials'))
    }),
    z.object({
      method: z.literal('totp'),
      credential: z.string().trim().length(6, t('errors.invalid'))
    }),
    z.object({
      method: z.literal('passkey')
    })
  ])

  async function verify(values: { credential: string }) {
    const parsed = stepUpSchema.safeParse({
      method: activeMethod,
      credential: values.credential
    })

    if (!parsed.success) {
      throw new Error(parsed.error.issues[0]?.message ?? t('errors.invalid'))
    }

    const { data } = parsed

    try {
      if (data.method === 'passkey') {
        const { flowId, options } =
          await forgeAPI.auth.passkey.login.options.mutate(undefined)

        const assertion = await startAuthentication({ optionsJSON: options })

        await forgeAPI.auth.stepUp.verify.mutate({
          method: 'passkey',
          purpose,
          moduleId,
          flowId,
          response: assertion
        })
      } else {
        await forgeAPI.auth.stepUp.verify.mutate(
          data.method === 'totp'
            ? { method: 'totp', purpose, moduleId, otp: data.credential }
            : {
                method: 'password',
                purpose,
                moduleId,
                password: data.credential
              }
        )
      }
    } catch {
      throw new Error(t('errors.invalid'))
    }

    try {
      await onVerified()
    } catch {
      throw new Error(t('errors.actionFailed'))
    }
  }

  return verify
}
