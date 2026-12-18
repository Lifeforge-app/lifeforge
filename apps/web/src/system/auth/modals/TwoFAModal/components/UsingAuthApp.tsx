import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { usePromiseLoading } from '@lifeforge/api'
import { Button, Text, TextInput } from '@lifeforge/ui'

function UsingAuthApp({
  callback
}: {
  callback: (otp: string) => Promise<void>
}) {
  const { t } = useTranslation('common.auth')
  const [otp, setOTP] = useState('')
  const [loading, onCallback] = usePromiseLoading(callback)

  async function verifyOTP() {
    await onCallback(otp)
  }

  return (
    <>
      <Text color="muted" mb="lg">
        {t('modals.twoFA.description')}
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
          setOTP(value.replace(/\D/g, '').slice(0, 6))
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
        loading={loading}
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
    </>
  )
}

export default UsingAuthApp
