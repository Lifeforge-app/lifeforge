// import * as webauthn from '@passwordless-id/webauthn'
import { useMutation } from '@tanstack/react-query'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'

import { useAuth, usePromiseLoading } from '@lifeforge/api'
import {
  Button,
  Flex,
  Stack,
  TextInput,
  toast,
  useModalStore
} from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

import TwoFAModal from '../modals/TwoFAModal'
import AuthSignInButton from './AuthSignInButtons'

function AuthForm({ providers }: { providers: string[] }) {
  const [emailOrUsername, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const emailOrUsernameRef = useRef(emailOrUsername)
  const passwordRef = useRef(password)
  const [formDisabled, setFormDisabled] = useState(false)
  const [searchParams] = useSearchParams()
  const { open } = useModalStore()
  const { t } = useTranslation('common.auth')
  const { authenticate } = useAuth()

  const passwordResetMutation = useMutation(
    forgeAPI.auth.passwordReset.request.mutationOptions({
      onSuccess: () => {
        toast.success(t('messages.passwordResetSent'))
      },
      onError: (error: Error) => {
        toast.error(error.message || t('messages.unknownError'))
      }
    })
  )

  const INPUT_FIELDS = [
    {
      label: 'emailOrUsername',
      placeholder: t('common.auth:inputs.emailOrUsername.placeholder'),
      icon: 'tabler:user',
      value: emailOrUsername,
      onChange: setEmail,
      inputMode: 'email'
    },
    {
      label: 'password',
      placeholder: '••••••••••••••••',
      icon: 'tabler:key',
      value: password,
      onChange: setPassword
    }
  ] as const

  const signIn = useCallback(async () => {
    const emailOrUsername = emailOrUsernameRef.current

    const password = passwordRef.current

    if (emailOrUsername.length === 0 || password.length === 0) {
      toast.error(t('messages.invalidFields'))

      return
    }

    setFormDisabled(true)

    await authenticate({ emailOrUsername: emailOrUsername, password })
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
  }, [authenticate, t])

  const [loading, onSubmit] = usePromiseLoading(signIn)

  const onInputKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        onSubmit()
      }
    },
    [onSubmit]
  )
  useEffect(() => {
    emailOrUsernameRef.current = emailOrUsername
  }, [emailOrUsername])
  useEffect(() => {
    passwordRef.current = password
  }, [password])

  return (
    <Stack maxWidth={{ sm: '70%' }} mt={{ base: 'lg', sm: '2xl' }}>
      {INPUT_FIELDS.map((input, index) => (
        <TextInput
          key={index}
          namespace="common.auth"
          {...input}
          disabled={
            formDisabled ||
            (searchParams.get('code') !== null &&
              searchParams.get('state') !== null)
          }
          isPassword={index === 1}
          onKeyDown={onInputKeyDown}
        />
      ))}
      <Flex justify="end">
        <Button
          icon={
            passwordResetMutation.isPending
              ? 'svg-spinners:ring-resize'
              : undefined
          }
          loading={passwordResetMutation.isPending}
          namespace="common.auth"
          p="sm"
          variant="plain"
          onClick={() => {
            passwordResetMutation.mutate(undefined)
          }}
        >
          forgotPassword
        </Button>
      </Flex>
      <AuthSignInButton
        loading={loading}
        providers={providers}
        signIn={onSubmit}
      />
    </Stack>
  )
}

export default AuthForm
