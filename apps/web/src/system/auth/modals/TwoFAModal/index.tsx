import { useTranslation } from 'react-i18next'

import { useTwoFA } from '@lifeforge/api'
import { Flex, ModalHeader, toast } from '@lifeforge/ui'

import UsingAuthApp from './components/UsingAuthApp'

function TwoFAModal({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation('common.auth')
  const { authWith2FA } = useTwoFA()

  async function verifyOTP(otp: string) {
    if (otp.length !== 6) {
      toast.error('OTP must be 6 digits')

      return
    }

    try {
      const name = await authWith2FA(otp)

      toast.success(t('messages.welcomeBack', { name }))
      onClose()
    } catch {
      toast.error('Invalid OTP')
    }
  }

  return (
    <Flex direction="column">
      <ModalHeader
        icon="tabler:lock-access"
        namespace="common.auth"
        title="twoFA"
        onClose={() => {
          window.location.reload()
        }}
      />
      <UsingAuthApp callback={verifyOTP} />
    </Flex>
  )
}

export default TwoFAModal
