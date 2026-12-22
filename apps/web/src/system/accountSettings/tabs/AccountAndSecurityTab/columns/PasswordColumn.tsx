import { useMutation, useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'

import {
  Button,
  OptionsColumn,
  WithQuery,
  toast,
  useModalStore
} from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

import ChangePasswordModal from '../../../modals/ChangePasswordModal'

function PasswordColumn() {
  const { t } = useTranslation('common.account-settings')
  const { open } = useModalStore()
  const smtpQuery = useQuery(forgeAPI.user.settings.getSmtp.queryOptions())

  const passwordResetMutation = useMutation(
    forgeAPI.auth.passwordReset.request.mutationOptions({
      onSuccess: () => {
        toast.success(t('messages.passwordReset.sent'))
      },
      onError: (error: Error) => {
        toast.error(error.message || t('messages.passwordReset.error'))
      }
    })
  )

  return (
    <WithQuery query={smtpQuery}>
      {smtp => {
        const smtpConfigured = Boolean(smtp.host && smtp.fromEmail)

        return (
          <OptionsColumn
            description={t(
              smtpConfigured
                ? 'settings.desc.passwordReset'
                : 'settings.desc.password'
            )}
            icon="tabler:key"
            title={t('settings.title.password')}
          >
            {smtpConfigured ? (
              <Button
                icon="tabler:mail"
                loading={passwordResetMutation.isPending}
                namespace="common.account-settings"
                variant="secondary"
                width={{ base: '100%', md: 'auto' }}
                onClick={() => {
                  passwordResetMutation.mutate(undefined)
                }}
              >
                sendResetEmail
              </Button>
            ) : (
              <Button
                icon="tabler:key"
                namespace="common.account-settings"
                variant="secondary"
                width={{ base: '100%', md: 'auto' }}
                onClick={() => {
                  open(ChangePasswordModal, {})
                }}
              >
                changePassword
              </Button>
            )}
          </OptionsColumn>
        )
      }}
    </WithQuery>
  )
}

export default PasswordColumn
