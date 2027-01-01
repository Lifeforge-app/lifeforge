import { useCallback } from 'react'

import { setAccessToken } from '../../../client/tokenStore'
import type { Contract } from '../../../contract'
import { createForgeProxy } from '../../../proxy'
import { useAuthInternal } from '../internalAuthContext'

const forgeAPI = createForgeProxy<Contract>()

export function usePassword() {
  const { setAuth, setTid, setUserData } = useAuthInternal()

  const authWithPassword = useCallback(
    async ({
      emailOrUsername,
      password
    }: {
      emailOrUsername: string
      password: string
    }): Promise<string | void> => {
      try {
        const loginData = await forgeAPI.auth.session.login.mutateRaw({
          emailOrUsername,
          password
        })

        if ('state' in loginData) {
          setTid(loginData.tid)

          return '2fa_required'
        }

        setAccessToken(loginData.accessToken)

        const userResponse = await forgeAPI.user.me.queryRaw()

        setUserData(userResponse.userData)
        setAuth(true)

        return 'success: ' + userResponse.userData.identity.name
      } catch (err) {
        if (!(err instanceof Error)) {
          throw err
        }

        if (
          err.message === 'Invalid authorization credentials' ||
          err.message === 'Failed to perform API request'
        ) {
          return 'invalid'
        }

        throw err
      }
    },
    [setAuth, setTid, setUserData]
  )

  return { authWithPassword }
}
