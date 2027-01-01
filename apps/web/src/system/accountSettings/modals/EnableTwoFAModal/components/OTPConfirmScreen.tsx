import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button, Flex, Text, TextInput, toast } from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

function OTPConfirmScreen({
  tid,
  onSuccess
}: {
  tid: string
  onSuccess: () => void
}) {
  const { t } = useTranslation('common.account-settings')
  const [otp, setOtp] = useState('')
  const [verifyOtpLoading, setVerifyOtpLoading] = useState(false)

  async function verifyOTP() {
    if (otp.length !== 6) {
      toast.error(t('otp.messages.invalid'))

      return
    }

    setVerifyOtpLoading(true)

    try {
      await forgeAPI.auth.twoFactor.enable.mutateRaw({ otp, tid })

      onSuccess()
    } catch {
      toast.error(t('otp.messages.failed'))
    } finally {
      setVerifyOtpLoading(false)
    }
  }

  return (
    <Flex centered direction="column" width="100%">
      <Text color="muted" mb="lg">
        {t('modals.enable2FA.confirmationDescription')}
      </Text>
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
          verifyOTP().catch(err => {
            console.error(err)
          })
        }}
      />
      <Button
        icon="tabler:arrow-right"
        iconPosition="end"
        loading={verifyOtpLoading}
        mt="md"
        namespace="common.vault"
        width="100%"
        onClick={() => {
          verifyOTP().catch(err => {
            console.error(err)
          })
        }}
      >
        otp.buttons.verify
      </Button>
    </Flex>
  )
}

export default OTPConfirmScreen
