import React, { useState } from 'react'

import type { ForgeEndpoint } from '@lifeforge/api'

import { CreatePasswordScreen } from './components/CreatePasswordScreen'
import { LockedScreen } from './components/LockedScreen'

export function WithMasterPassword<TCreationOutput>({
  controllers,
  hasMasterPassword,
  onCreate,
  onRecoveryRequested,
  passkeyUnlock,
  children
}: {
  controllers: {
    createPassword: ForgeEndpoint<{
      __isForgeContract: true
      __output: TCreationOutput
    }>
    getChallenge: ForgeEndpoint
    verifyPassword: ForgeEndpoint
  }
  hasMasterPassword: boolean
  onCreate?: (data: TCreationOutput) => void
  onRecoveryRequested?: () => void
  passkeyUnlock?: {
    onUnlock: () => Promise<boolean>
  }
  children: (masterPassword: string) => React.ReactNode
}) {
  const [masterPassword, setMasterPassword] = useState('')
  const [passkeyUnlocked, setPasskeyUnlocked] = useState(false)

  async function handlePasskeyUnlock(): Promise<boolean> {
    if (!passkeyUnlock) return false

    const unlocked = await passkeyUnlock.onUnlock()

    if (unlocked) {
      setPasskeyUnlocked(true)
    }

    return unlocked
  }

  if (!hasMasterPassword) {
    return (
      <CreatePasswordScreen
        challengeController={controllers.getChallenge}
        controller={controllers.createPassword}
        onCreate={onCreate}
      />
    )
  }

  if (masterPassword === '' && !passkeyUnlocked) {
    return (
      <LockedScreen
        challengeController={controllers.getChallenge}
        passkeyUnlock={
          passkeyUnlock
            ? {
                onUnlock: handlePasskeyUnlock
              }
            : undefined
        }
        setMasterPassword={setMasterPassword}
        verifyController={controllers.verifyPassword}
        onRecoveryRequested={onRecoveryRequested}
      />
    )
  }

  return children(masterPassword)
}
