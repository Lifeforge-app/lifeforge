import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { usePassword, usePromiseLoading } from '@lifeforge/api'
import { toast, useModalStore } from '@lifeforge/ui'

import TwoFAModal from '../modals/TwoFAModal'

function usePasswordSignIn() {
  const [emailOrUsername, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const emailOrUsernameRef = useRef(emailOrUsername)
  const passwordRef = useRef(password)
  const [formDisabled, setFormDisabled] = useState(false)
  const { open } = useModalStore()
  const { t } = useTranslation('common.auth')
  const { authWithPassword } = usePassword()

  const signIn = useCallback(async () => {
    const emailOrUsername = emailOrUsernameRef.current

    const password = passwordRef.current

    if (emailOrUsername.length === 0 || password.length === 0) {
      toast.error(t('messages.invalidFields'))

      return
    }

    setFormDisabled(true)

    await authWithPassword({ emailOrUsername: emailOrUsername, password })
      .then(res => {
        if (res === '2fa_required' || !res) {
          open(TwoFAModal, {})

          return
        }

        if (res === 'invalid') {
          toast.error(t('messages.invalidCredentials'))

          return
        }

        if (res.startsWith('success')) {
          toast.success(
            t('messages.welcomeBack', {
              name: res.split(' ').slice(1).join(' ')
            })
          )
        } else {
          throw new Error()
        }
      })
      .catch(e => {
        console.error(e)
        toast.error(t('messages.invalidLoginAttempt'))
      })
      .finally(() => {
        setFormDisabled(false)
      })
  }, [authWithPassword, open, t])

  const [loading, onSubmit] = usePromiseLoading(signIn)

  useEffect(() => {
    emailOrUsernameRef.current = emailOrUsername
  }, [emailOrUsername])

  useEffect(() => {
    passwordRef.current = password
  }, [password])

  return {
    emailOrUsername,
    setEmail,
    password,
    setPassword,
    formDisabled,
    loading,
    onSubmit
  }
}

export default usePasswordSignIn
