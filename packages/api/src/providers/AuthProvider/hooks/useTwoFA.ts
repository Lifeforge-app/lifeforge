import { useCallback } from 'react'

import { setAccessToken } from '../../../client/tokenStore'
import type { Contract } from '../../../contract'
import { createForgeProxy } from '../../../proxy'
import { useAuthInternal } from '../internalAuthContext'

const forgeAPI = createForgeProxy<Contract>()

export function useTwoFA() {
  const { setAuth, setUserData, tid } = useAuthInternal()

  const authWith2FA = useCallback(
    async (otp: string): Promise<string> => {
      const data = await forgeAPI.auth.twoFactor.verify.mutateRaw({
        otp,
        tid: tid.current
      })

      setAccessToken(data.accessToken)

      const userResponse = await forgeAPI.user.me.queryRaw()

      setUserData(userResponse.userData)
      setAuth(true)

      return userResponse.userData.identity.name || ''
    },
    [setAuth, setUserData, tid]
  )

  return { authWith2FA }
}
