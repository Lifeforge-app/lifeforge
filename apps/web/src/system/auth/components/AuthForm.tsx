import { useMutation } from '@tanstack/react-query'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'

import { Button, Flex, Stack, TextInput, toast } from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

import usePasswordSignIn from '../hooks/usePasswordSignIn'
import AuthSignInButton from './AuthSignInButtons'

function AuthForm({ providers }: { providers: string[] }) {
  const { t } = useTranslation('common.auth')
  const [searchParams] = useSearchParams()

  const {
    emailOrUsername,
    setEmail,
    password,
    setPassword,
    formDisabled,
    loading,
    onSubmit
  } = usePasswordSignIn()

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

  const onInputKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter') {
        onSubmit()
      }
    },
    [onSubmit]
  )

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
