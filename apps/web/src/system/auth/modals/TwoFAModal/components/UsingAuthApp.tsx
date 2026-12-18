import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { usePromiseLoading } from '@lifeforge/api'
import { Button, NumberInput, Text } from '@lifeforge/ui'

function UsingAuthApp({
  callback
}: {
  callback: (otp: string) => Promise<void>
}) {
  const { t } = useTranslation('common.auth')
  const [otp, setOTP] = useState<number | undefined>(undefined)
  const [loading, onCallback] = usePromiseLoading(callback)

  async function verifyOTP() {
    await onCallback(otp === undefined ? '' : String(otp))
  }

  return (
    <>
      <Text color="muted" mb="lg">
        {t('modals.twoFA.description')}
      </Text>
      <NumberInput
        autoFocus
        icon="tabler:lock-access"
        label="OTP"
        namespace={false}
        placeholder="000000"
        value={otp}
        onChange={value => {
          setOTP(value === 0 ? undefined : value)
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
