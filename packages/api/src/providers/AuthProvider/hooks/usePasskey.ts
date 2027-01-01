import { startAuthentication } from '@simplewebauthn/browser'
import { useCallback } from 'react'

import { setAccessToken } from '../../../client/tokenStore'
import type { Contract } from '../../../contract'
import { createForgeProxy } from '../../../proxy'
import { useAuthInternal } from '../internalAuthContext'

const forgeAPI = createForgeProxy<Contract>()

export function usePasskey() {
  const { setAuth, setUserData } = useAuthInternal()

  const authWithPasskey = useCallback(async (): Promise<string | void> => {
    try {
      const { flowId, options } =
        await forgeAPI.auth.passkey.login.options.mutateRaw(undefined)

      const assertion = await startAuthentication({ optionsJSON: options })

      const passkeyData = await forgeAPI.auth.passkey.login.verify.mutateRaw({
        flowId,
        response: assertion
      })

      setAccessToken(passkeyData.accessToken)

      const userResponse = await forgeAPI.user.me.queryRaw()

      setUserData(userResponse.userData)
      setAuth(true)

      return 'success: ' + userResponse.userData.identity.name
    } catch (err) {
      console.error(err)

      return 'invalid'
    }
  }, [setAuth, setUserData])

  return { authWithPasskey }
}
