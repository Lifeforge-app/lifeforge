import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useMemo } from 'react'
import { Controller, useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import z from 'zod'

import type { InferOutput } from '@lifeforge/api'
import {
  Box,
  Button,
  Flex,
  NumberInput,
  OptionsColumn,
  Switch,
  TextField,
  toast,
  useModalStore
} from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

import TestSMTPModal from '../../../modals/TestSMTPModal'

interface SMTPFormValues {
  host: string
  port: number
  secure: boolean
  username: string
  password: string
  fromName: string
  fromEmail: string
}

function SMTPConfigurationForm({
  config
}: {
  config: InferOutput<typeof forgeAPI.user.settings.getSmtp>
}) {
  const { t } = useTranslation('common.account-settings')
  const { open } = useModalStore()
  const queryClient = useQueryClient()

  const schema = useMemo(
    () =>
      z.object({
        host: z.string().trim().min(1, t('validation.smtpHostRequired')),
        port: z
          .number()
          .int(t('validation.smtpPortInvalid'))
          .min(1, t('validation.smtpPortInvalid'))
          .max(65535, t('validation.smtpPortInvalid')),
        secure: z.boolean(),
        username: z.string(),
        password: z.string(),
        fromName: z.string(),
        fromEmail: z
          .string()
          .trim()
          .min(1, t('validation.smtpFromEmailRequired'))
          .email(t('validation.smtpFromEmailInvalid'))
      }),
    [t]
  )

  const form = useForm<SMTPFormValues>({
    defaultValues: {
      host: config.host,
      port: config.port,
      secure: config.secure,
      username: config.username,
      password: '',
      fromName: config.fromName,
      fromEmail: config.fromEmail
    },
    mode: 'all',
    resolver: zodResolver(schema)
  })

  const saveMutation = useMutation(
    forgeAPI.user.settings.updateSmtp.mutationOptions({
      onSuccess: (_, variables) => {
        form.reset({
          host: variables.data.host,
          port: variables.data.port,
          secure: variables.data.secure,
          username: variables.data.username,
          password: '',
          fromName: variables.data.fromName,
          fromEmail: variables.data.fromEmail
        })
        queryClient.invalidateQueries({
          queryKey: forgeAPI.user.settings.getSmtp.key
        })
        toast.success(t('messages.smtp.saveSuccess'))
      },
      onError: () => {
        toast.error(t('messages.smtp.saveError'))
      }
    })
  )

  const handleSubmit = form.handleSubmit(async values => {
    await saveMutation.mutateAsync({
      data: {
        host: values.host,
        port: values.port,
        secure: values.secure,
        username: values.username,
        password: values.password || undefined,
        fromName: values.fromName,
        fromEmail: values.fromEmail
      }
    })
  })

  return (
    <>
      <OptionsColumn
        breakpoint="md"
        description={t('settings.desc.smtpHost')}
        icon="tabler:server"
        title={t('settings.title.smtpHost')}
      >
        <Box width={{ base: '100%', md: '22em' }}>
          <TextField
            required
            control={form.control}
            label="smtpHost"
            name="host"
            namespace="common.account-settings"
            placeholder={t('inputs.smtpHost.placeholder')}
            variant="plain"
          />
        </Box>
      </OptionsColumn>

      <OptionsColumn
        breakpoint="md"
        description={t('settings.desc.smtpPort')}
        icon="tabler:plug"
        title={t('settings.title.smtpPort')}
      >
        <Box width={{ base: '100%', md: '12em' }}>
          <Controller
            control={form.control}
            name="port"
            render={({ field, fieldState }) => (
              <NumberInput
                required
                errorMsg={fieldState.error?.message}
                icon="tabler:plug"
                label="smtpPort"
                max={65535}
                min={1}
                namespace="common.account-settings"
                placeholder={t('inputs.smtpPort.placeholder')}
                value={field.value}
                variant="plain"
                onChange={field.onChange}
              />
            )}
          />
        </Box>
      </OptionsColumn>

      <OptionsColumn
        breakpoint={false}
        description={t('settings.desc.smtpSecure')}
        icon="tabler:lock"
        title={t('settings.title.smtpSecure')}
      >
        <Switch
          value={form.watch('secure')}
          onChange={value =>
            form.setValue('secure', value, {
              shouldDirty: true,
              shouldValidate: true
            })
          }
        />
      </OptionsColumn>

      <OptionsColumn
        breakpoint="md"
        description={t('settings.desc.smtpUsername')}
        icon="tabler:user"
        title={t('settings.title.smtpUsername')}
      >
        <Box width={{ base: '100%', md: '22em' }}>
          <TextField
            control={form.control}
            label="smtpUsername"
            name="username"
            namespace="common.account-settings"
            placeholder={t('inputs.smtpUsername.placeholder')}
            variant="plain"
          />
        </Box>
      </OptionsColumn>

      <OptionsColumn
        breakpoint="md"
        description={t('settings.desc.smtpPassword')}
        icon="tabler:key"
        title={t('settings.title.smtpPassword')}
      >
        <Box width={{ base: '100%', md: '22em' }}>
          <TextField
            isPassword
            control={form.control}
            label="smtpPassword"
            name="password"
            namespace="common.account-settings"
            placeholder={t(
              config.passwordConfigured
                ? 'inputs.smtpPassword.placeholderConfigured'
                : 'inputs.smtpPassword.placeholder'
            )}
            variant="plain"
          />
        </Box>
      </OptionsColumn>

      <OptionsColumn
        breakpoint="md"
        description={t('settings.desc.smtpFromName')}
        icon="tabler:user"
        title={t('settings.title.smtpFromName')}
      >
        <Box width={{ base: '100%', md: '22em' }}>
          <TextField
            control={form.control}
            label="smtpFromName"
            name="fromName"
            namespace="common.account-settings"
            placeholder={t('inputs.smtpFromName.placeholder')}
            variant="plain"
          />
        </Box>
      </OptionsColumn>

      <OptionsColumn
        breakpoint="md"
        description={t('settings.desc.smtpFromEmail')}
        icon="tabler:mail"
        title={t('settings.title.smtpFromEmail')}
      >
        <Box width={{ base: '100%', md: '22em' }}>
          <TextField
            required
            control={form.control}
            inputMode="email"
            label="smtpFromEmail"
            name="fromEmail"
            namespace="common.account-settings"
            placeholder={t('inputs.smtpFromEmail.placeholder')}
            variant="plain"
          />
        </Box>
      </OptionsColumn>

      <OptionsColumn
        breakpoint="md"
        description={t('settings.desc.smtpActions')}
        icon="tabler:device-floppy"
        title={t('settings.title.smtpActions')}
      >
        <Flex
          align="center"
          direction={{ base: 'column', md: 'row' }}
          gap="sm"
          width={{ base: '100%', md: 'auto' }}
        >
          <Button
            icon="tabler:send"
            namespace="common.account-settings"
            variant="secondary"
            width={{ base: '100%', md: 'auto' }}
            onClick={() => open(TestSMTPModal, {})}
          >
            sendTestEmail
          </Button>
          <Button
            disabled={!form.formState.isDirty}
            icon="tabler:device-floppy"
            loading={saveMutation.isPending}
            namespace="common.account-settings"
            width={{ base: '100%', md: 'auto' }}
            onClick={handleSubmit}
          >
            save
          </Button>
        </Flex>
      </OptionsColumn>
    </>
  )
}

export default SMTPConfigurationForm
