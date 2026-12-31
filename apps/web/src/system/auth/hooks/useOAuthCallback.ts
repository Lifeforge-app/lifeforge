import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'

import { useOAuth } from '@lifeforge/api'
import { toast, useModalStore } from '@lifeforge/ui'

import TwoFAModal from '../modals/TwoFAModal'

function useOAuthCallback() {
  const { open } = useModalStore()
  const { authWithOAuth } = useOAuth()
  const { t } = useTranslation('common.auth')
  const [searchParams, setSearchParams] = useSearchParams()

  useEffect(() => {
    const code = searchParams.get('code')
    const state = searchParams.get('state')

    if (!code || !state) return

    authWithOAuth(code, state).then(result => {
      if (!result) {
        setSearchParams({})

        return
      }

      if (result === '2fa_required') {
        open(TwoFAModal, {})
      }

      if (result.startsWith('success')) {
        toast.success(
          t('messages.welcomeBack', {
            name: result.split(' ').slice(1).join(' ')
          })
        )
      }
    })
  }, [searchParams])
}

export default useOAuthCallback
