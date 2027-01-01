import { useCallback } from 'react'

import { moduleUnlockStore } from '../../../client/moduleUnlockStore'
import { clearAccessToken } from '../../../client/tokenStore'
import type { Contract } from '../../../contract'
import { createForgeProxy } from '../../../proxy'
import { useAuthInternal } from '../internalAuthContext'

const forgeAPI = createForgeProxy<Contract>()

export function useLogout() {
  const { setAuth, setUserData } = useAuthInternal()

  const logout = useCallback(() => {
    clearAccessToken()
    moduleUnlockStore.clearAll()
    setAuth(false)
    setUserData(null)

    forgeAPI.auth.session.logout.mutateRaw(undefined).catch(() => {})
  }, [setAuth, setUserData])

  return { logout }
}
