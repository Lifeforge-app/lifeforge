import { useCallback } from 'react'

import { setAccessToken } from '../../../client/tokenStore'
import type { Contract } from '../../../contract'
import { createForgeProxy } from '../../../proxy'
import { useAuthInternal } from '../internalAuthContext'

const forgeAPI = createForgeProxy<Contract>()

export function useOAuth() {
  const { setAuth, setAuthLoading, setTid, setUserData } = useAuthInternal()

  const authWithOAuth = useCallback(
    async (code: string, state: string): Promise<string | false> => {
      try {
        const storedState = sessionStorage.getItem('oauthState')
        const storedProvider = sessionStorage.getItem('oauthProvider')

        if (!state || !storedState || !storedProvider) {
          return false
        }

        sessionStorage.removeItem('oauthState')
        sessionStorage.removeItem('oauthProvider')

        if (storedState !== state) {
          return false
        }

        const oauthData = await forgeAPI.auth.oauth.verify.mutateRaw({
          code,
          provider: storedProvider,
          state
        })

        if ('state' in oauthData) {
          setTid(oauthData.tid)

          return '2fa_required'
        }

        setAccessToken(oauthData.accessToken)

        const userResponse = await forgeAPI.user.me.queryRaw()

        setUserData(userResponse.userData)
        setAuth(true)

        return 'success: ' + userResponse.userData.identity.name
      } catch {
        setAuth(false)
        setUserData(null)

        return false
      } finally {
        setAuthLoading(false)
      }
    },
    [setAuth, setAuthLoading, setTid, setUserData]
  )

  return { authWithOAuth }
}
