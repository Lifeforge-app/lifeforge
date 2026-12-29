import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useAuth } from '@lifeforge/api'
import {
  Box,
  Button,
  Flex,
  ModalHeader,
  Text,
  TextInput,
  toast
} from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

function DisableTwoFAModal({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation('common.account-settings')
  const { setUserData } = useAuth()
  const [otp, setOtp] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit() {
    if (otp.length !== 6) {
      toast.error('OTP must be 6 digits')

      return
    }

    setLoading(true)

    try {
      await forgeAPI.auth['2fa'].disable.mutateRaw({ otp })

      setUserData(userData =>
        userData ? { ...userData, twoFAEnabled: false } : null
      )
      toast.success(t('messages.twoFA.disableSuccess'))
      onClose()
    } catch {
      toast.error('Failed to disable 2FA')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Box maxWidth={{ lg: '30em' }}>
      <ModalHeader
        icon="tabler:lock-access"
        namespace="common.account-settings"
        title="disable2FA"
        onClose={onClose}
      />
      <Flex direction="column" gap="md">
        <Text color="muted">{t('modals.disable2FA.description')}</Text>
        <TextInput
          autoFocus
          icon="tabler:lock-access"
          inputMode="numeric"
          label="OTP"
          namespace={false}
          placeholder="000000"
          value={otp}
          onChange={value => {
            setOtp(value.replace(/\D/g, '').slice(0, 6))
          }}
          onEnter={() => {
            handleSubmit().catch(err => {
              console.error(err)
            })
          }}
        />
        <Button
          icon="tabler:arrow-right"
          iconPosition="end"
          loading={loading}
          namespace="common.vault"
          width="100%"
          onClick={() => {
            handleSubmit().catch(err => {
              console.error(err)
            })
          }}
        >
          otp.buttons.verify
        </Button>
      </Flex>
    </Box>
  )
}

export default DisableTwoFAModal
