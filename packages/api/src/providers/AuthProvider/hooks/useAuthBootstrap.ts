import { useEffect } from 'react'

import {
  clearAccessToken,
  getAccessToken,
  setAccessToken
} from '../../../client/tokenStore'
import type { Contract } from '../../../contract'
import { createForgeProxy } from '../../../proxy'
import type { UserData } from '../index'

let bootstrapped = false

const forgeAPI = createForgeProxy<Contract>()

export function useAuthBootstrap({
  setAuth,
  setAuthLoading,
  setUserData
}: {
  setAuth: (value: boolean) => void
  setAuthLoading: React.Dispatch<React.SetStateAction<boolean>>
  setUserData: React.Dispatch<React.SetStateAction<UserData | null>>
}) {
  useEffect(() => {
    if (getAccessToken()) {
      setAuth(true)
      setAuthLoading(true)

      forgeAPI.user.me
        .queryRaw()
        .then(data => {
          setUserData(data.userData)
        })
        .catch(() => {
          clearAccessToken()
          setAuth(false)
          setUserData(null)
        })
        .finally(() => {
          setAuthLoading(false)
        })

      return
    }

    if (bootstrapped) return

    bootstrapped = true
    setAuthLoading(true)

    forgeAPI.auth.session.refresh
      .mutateRaw(undefined)
      .then((data: { accessToken: string }) => {
        setAccessToken(data.accessToken)

        return forgeAPI.user.me.queryRaw()
      })
      .then(data => {
        setUserData(data.userData)
        setAuth(true)
      })
      .catch(() => {
        setAuth(false)
        setUserData(null)
      })
      .finally(() => {
        setAuthLoading(false)
      })
  }, [])
}
