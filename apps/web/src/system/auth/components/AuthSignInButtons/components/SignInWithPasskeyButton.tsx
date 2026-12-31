import { browserSupportsWebAuthn } from '@simplewebauthn/browser'
import { memo, useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useAuth, usePasskey } from '@lifeforge/api'
import { Button, toast } from '@lifeforge/ui'

function SignInWithPasskeyButton({ loading }: { loading: boolean }) {
  const { auth } = useAuth()
  const { authWithPasskey } = usePasskey()
  const { t } = useTranslation('common.auth')
  const [passkeyLoading, setPasskeyLoading] = useState(false)

  const signInWithPasskey = useCallback(async () => {
    setPasskeyLoading(true)

    try {
      const result = await authWithPasskey()

      if (result === 'invalid') {
        toast.error(t('messages.passkeyFailed'))

        return
      }

      if (result?.startsWith('success')) {
        toast.success(
          t('messages.welcomeBack', {
            name: result.split(' ').slice(1).join(' ')
          })
        )
      }
    } finally {
      setPasskeyLoading(false)
    }
  }, [authWithPasskey, t])

  if (!browserSupportsWebAuthn()) return null

  return (
    <Button
      icon="tabler:fingerprint"
      loading={loading || auth || passkeyLoading}
      namespace="common.auth"
      variant="secondary"
      width="100%"
      onClick={signInWithPasskey}
    >
      signInWithPasskey
    </Button>
  )
}

export default memo(SignInWithPasskeyButton)
