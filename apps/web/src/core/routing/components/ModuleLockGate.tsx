import { moduleUnlockStore, useAuth } from '@lifeforge/api'
import { EmptyStateScreen, useModalStore } from '@lifeforge/ui'
import { useEffect, useRef } from 'react'

import StepUpVerificationModal from '@/core/components/moduleLocks/StepUpVerificationModal'
import { useUnlockedModules } from '@/core/hooks/useUnlockedModules'

interface ModuleLockGateProps {
  moduleId?: string
  namespace: string
  children: React.ReactNode
}

function ModuleLockGate({
  moduleId,
  namespace,
  children
}: ModuleLockGateProps) {
  const { userData } = useAuth()
  const unlockedModules = useUnlockedModules()
  const { open } = useModalStore()
  const openedForModuleRef = useRef<string | null>(null)

  const locked = Boolean(
    moduleId &&
      userData?.preferences.lockedModules.includes(moduleId) &&
      !unlockedModules.has(namespace)
  )

  useEffect(() => {
    if (!locked || !moduleId) {
      openedForModuleRef.current = null

      return
    }

    if (openedForModuleRef.current === moduleId) return

    openedForModuleRef.current = moduleId

    open(
      StepUpVerificationModal,
      {
        purpose: 'module',
        moduleId,
        onVerified: () => {
          moduleUnlockStore.unlock(namespace)
        }
      },
      `module-lock:${moduleId}`
    )
  }, [locked, moduleId, namespace, open])

  if (!locked) {
    return children
  }

  return (
    <EmptyStateScreen
      CTAButtonProps={{
        children: 'buttons.unlock',
        icon: 'tabler:lock-open',
        namespace: 'common.module-lock',
        onClick: () => {
          if (!moduleId) return

          open(
            StepUpVerificationModal,
            {
              purpose: 'module',
              moduleId,
              onVerified: () => {
                moduleUnlockStore.unlock(namespace)
              }
            },
            `module-lock:${moduleId}`
          )
        }
      }}
      icon="tabler:lock"
      message={{
        id: 'locked',
        namespace: 'common.module-lock'
      }}
    />
  )
}

export default ModuleLockGate
