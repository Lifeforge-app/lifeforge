import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState
} from 'react'

import type { InferOutput } from '../..'
import type { Contract } from '../../contract'
import type { createForgeProxy } from '../../proxy'
import { useAuthBootstrap } from './hooks/useAuthBootstrap'
import { useTid } from './hooks/useTid'
import { AuthInternalContext } from './internalAuthContext'

type ForgeAPI = ReturnType<typeof createForgeProxy<Contract>>

export type UserData = InferOutput<ForgeAPI['user']['me']>['userData']

export type FileReference = NonNullable<UserData['identity']['avatar']>

interface AuthData {
  auth: boolean
  authLoading: boolean
  userData: UserData | null
}

export const AuthContext = createContext<AuthData | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [auth, _setAuth] = useState(false)
  const [userData, setUserData] = useState<UserData | null>(null)
  const [authLoading, setAuthLoading] = useState(true)
  const { tid, setTid } = useTid()

  const setAuth = useCallback(
    (value: boolean) => {
      _setAuth(value)
    },
    [_setAuth]
  )

  useAuthBootstrap({ setAuth, setAuthLoading, setUserData })

  const value = useMemo(
    () => ({
      auth,
      authLoading,
      userData
    }),
    [auth, authLoading, userData]
  )

  const internalValue = useMemo(
    () => ({
      setAuth,
      setAuthLoading,
      setUserData,
      tid,
      setTid
    }),
    [setAuth, setTid, tid]
  )

  return (
    <AuthContext value={value}>
      <AuthInternalContext value={internalValue}>
        {children}
      </AuthInternalContext>
    </AuthContext>
  )
}

export function useAuth(): AuthData {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider')
  }

  return context
}
