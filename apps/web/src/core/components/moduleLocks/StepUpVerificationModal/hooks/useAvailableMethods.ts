import { browserSupportsWebAuthn } from '@simplewebauthn/browser'
import { useAuth } from '@lifeforge/api'
import { useTranslation } from 'react-i18next'

export type StepUpMethod = 'password' | 'totp' | 'passkey'

export interface AvailableMethod {
  value: StepUpMethod
  label: string
  icon: string
}

export function useAvailableMethods(): AvailableMethod[] {
  const { t } = useTranslation('common.module-lock')
  const { userData } = useAuth()

  const methods: {
    value: StepUpMethod
    icon: string
    available: boolean
  }[] = [
    {
      value: 'passkey',
      icon: 'tabler:fingerprint',
      available: Boolean(
        userData?.security.hasPasskeys && browserSupportsWebAuthn()
      )
    },
    {
      value: 'totp',
      icon: 'tabler:lock-access',
      available: Boolean(userData?.security.twoFAEnabled)
    },
    {
      value: 'password',
      icon: 'tabler:key',
      available: true
    }
  ]

  return methods
    .filter(method => method.available)
    .map(({ value, icon }) => ({
      value,
      label: t(`inputs.${value}`),
      icon
    }))
}
