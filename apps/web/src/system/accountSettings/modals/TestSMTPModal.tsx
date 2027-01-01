import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import z from 'zod'

import { useAuth } from '@lifeforge/api'
import { FormModal, TextField, toast } from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

interface TestSMTPFormValues {
  recipient: string
}

function TestSMTPModal({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation('common.account-settings')
  const { userData } = useAuth()

  const schema = useMemo(
    () =>
      z.object({
        recipient: z
          .string()
          .trim()
          .min(1, t('validation.smtpRecipientRequired'))
          .email(t('validation.smtpRecipientInvalid'))
      }),
    [t]
  )

  const form = useForm<TestSMTPFormValues>({
    defaultValues: {
      recipient: userData?.identity.email || ''
    },
    mode: 'all',
    resolver: zodResolver(schema)
  })

  const testMutation = useMutation(
    forgeAPI.user.settings.testSmtp.mutationOptions()
  )

  return (
    <FormModal
      form={form}
      submissionConfig={{
        icon: 'tabler:send',
        label: 'common.account-settings:buttons.sendTestEmail',
        handler: async values => {
          try {
            await testMutation.mutateAsync({ recipient: values.recipient })
            toast.success(t('messages.smtp.testSuccess'))
          } catch (error) {
            const detail = error instanceof Error ? error.message : ''

            throw new Error(
              detail
                ? `${t('messages.smtp.testError')}: ${detail}`
                : t('messages.smtp.testError'),
              { cause: error }
            )
          }
        }
      }}
      uiConfig={{
        icon: 'tabler:send',
        namespace: 'common.account-settings',
        title: 'testSmtp',
        onClose
      }}
    >
      <TextField
        required
        control={form.control}
        icon="tabler:mail"
        inputMode="email"
        label="testRecipient"
        name="recipient"
        namespace="common.account-settings"
        placeholder={t('inputs.testRecipient.placeholder')}
      />
    </FormModal>
  )
}

export default TestSMTPModal
