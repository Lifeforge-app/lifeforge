import { useAuth, useUpdateUserData } from '@lifeforge/api'
import { toast } from '@lifeforge/ui'
import { useTranslation } from 'react-i18next'

import StepUpVerificationModal from '@/core/components/moduleLocks/StepUpVerificationModal'
import forgeAPI from '@/core/utils/forgeAPI'

interface ModifyModuleLockModalData {
  moduleId: string
  moduleName: string
  locked: boolean
}

function ModifyModuleLockModal({
  data: { moduleId, moduleName, locked },
  onClose
}: {
  data: ModifyModuleLockModalData
  onClose: () => void
}) {
  const { t } = useTranslation('common.module-lock')
  const { userData } = useAuth()
  const { updateUserData } = useUpdateUserData()

  async function handleVerified() {
    await forgeAPI.moduleManager.toggleModuleLock.mutate({
      moduleId,
      locked
    })

    const current = userData?.preferences.lockedModules ?? []

    updateUserData({
      preferences: {
        lockedModules: locked
          ? [...current, moduleId]
          : current.filter(id => id !== moduleId)
      }
    })

    toast.success(
      t(locked ? 'toasts.locked' : 'toasts.lockRemoved', {
        module: moduleName
      })
    )
  }

  return (
    <StepUpVerificationModal
      data={{
        action: locked ? 'lock' : 'unlock',
        purpose: 'config',
        onVerified: handleVerified
      }}
      onClose={onClose}
    />
  )
}

export default ModifyModuleLockModal
