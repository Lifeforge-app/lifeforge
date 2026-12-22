import { useMutation, useQuery } from '@tanstack/react-query'
import { type ReactNode, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSearchParams } from 'react-router'

import {
  Button,
  Flex,
  LifeForgeLogo,
  LoadingScreen,
  Stack,
  Text,
  TextInput,
  toast
} from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

interface ResetLayoutProps {
  title: string
  description: string
  children: ReactNode
}

function ResetLayout({ title, description, children }: ResetLayoutProps) {
  return (
    <Flex centered direction="column" px="xl" width="100%">
      <LifeForgeLogo mb="xl" size="lg" />
      <Text
        align="center"
        as="h2"
        size={{ base: '4xl', sm: '5xl' }}
        tracking="wide"
        weight="semibold"
      >
        {title}
      </Text>
      <Text
        align="center"
        as="p"
        color="muted"
        mt={{ base: 'sm', sm: 'md' }}
        size={{ base: 'base', sm: 'xl' }}
      >
        {description}
      </Text>
      <Stack maxWidth="40em" mt="2xl" width="100%">
        {children}
      </Stack>
    </Flex>
  )
}

function ResetPasswordPage() {
  const { t } = useTranslation('common.auth')
  const [searchParams] = useSearchParams()

  const token = searchParams.get('token') ?? ''

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [completed, setCompleted] = useState(false)

  const verifyQuery = useQuery(
    forgeAPI.auth.passwordReset.verify.input({ token }).queryOptions({
      enabled: Boolean(token)
    })
  )

  const resetMutation = useMutation(
    forgeAPI.auth.passwordReset.reset.mutationOptions({
      onSuccess: () => {
        setCompleted(true)
      },
      onError: () => {
        toast.error(t('messages.passwordResetInvalid'))
      }
    })
  )

  const handleSubmit = () => {
    const nextErrors: Record<string, string> = {}

    if (!password) {
      nextErrors.password = t('validation.passwordRequired')
    } else if (password.length < 8) {
      nextErrors.password = t('validation.passwordTooShort')
    }

    if (!confirmPassword) {
      nextErrors.confirmPassword = t('validation.passwordRequired')
    } else if (password !== confirmPassword) {
      nextErrors.confirmPassword = t('validation.passwordMismatch')
    }

    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) return

    resetMutation.mutate({
      token,
      password,
      passwordConfirm: confirmPassword
    })
  }

  const goToSignIn = () => {
    window.location.replace('/auth')
  }

  if (!token) {
    return (
      <ResetLayout
        description={t('resetPassword.invalidDesc')}
        title={t('resetPassword.invalidTitle')}
      >
        <Button
          icon="tabler:arrow-right"
          iconPosition="end"
          namespace="common.auth"
          onClick={goToSignIn}
        >
          backToSignIn
        </Button>
      </ResetLayout>
    )
  }

  if (verifyQuery.status === 'pending') {
    return (
      <Flex centered direction="column" px="xl" width="100%">
        <LoadingScreen />
      </Flex>
    )
  }

  if (verifyQuery.isError || verifyQuery.data !== true) {
    return (
      <ResetLayout
        description={t('resetPassword.invalidDesc')}
        title={t('resetPassword.invalidTitle')}
      >
        <Button
          icon="tabler:arrow-right"
          iconPosition="end"
          namespace="common.auth"
          onClick={goToSignIn}
        >
          backToSignIn
        </Button>
      </ResetLayout>
    )
  }

  if (completed) {
    return (
      <ResetLayout
        description={t('resetPassword.successDesc')}
        title={t('resetPassword.successTitle')}
      >
        <Button
          icon="tabler:arrow-right"
          iconPosition="end"
          namespace="common.auth"
          onClick={goToSignIn}
        >
          backToSignIn
        </Button>
      </ResetLayout>
    )
  }

  return (
    <ResetLayout
      description={t('resetPassword.desc')}
      title={t('resetPassword.title')}
    >
      <TextInput
        isPassword
        required
        disabled={resetMutation.isPending}
        errorMsg={errors.password}
        icon="tabler:lock"
        label="password"
        namespace="common.auth"
        placeholder={t('inputs.password.placeholder')}
        value={password}
        onChange={value => {
          setPassword(value)
          setErrors(prev => ({ ...prev, password: '' }))
        }}
        onEnter={handleSubmit}
      />
      <TextInput
        isPassword
        required
        disabled={resetMutation.isPending}
        errorMsg={errors.confirmPassword}
        icon="tabler:lock-check"
        label="confirmPassword"
        namespace="common.auth"
        placeholder={t('inputs.confirmPassword.placeholder')}
        value={confirmPassword}
        onChange={value => {
          setConfirmPassword(value)
          setErrors(prev => ({ ...prev, confirmPassword: '' }))
        }}
        onEnter={handleSubmit}
      />
      <Button
        icon="tabler:key"
        loading={resetMutation.isPending}
        mt="md"
        namespace="common.auth"
        onClick={handleSubmit}
      >
        resetPassword
      </Button>
    </ResetLayout>
  )
}

export default ResetPasswordPage
