import type { RefObject } from 'react'
import { createContext, useContext } from 'react'

import type { UserData } from './index'

export interface AuthInternalData {
  setAuth: (value: boolean) => void
  setAuthLoading: React.Dispatch<React.SetStateAction<boolean>>
  setUserData: React.Dispatch<React.SetStateAction<UserData | null>>
  tid: RefObject<string>
  setTid: (value: string) => void
}

export const AuthInternalContext = createContext<AuthInternalData | undefined>(
  undefined
)

export function useAuthInternal(): AuthInternalData {
  const context = useContext(AuthInternalContext)

  if (!context) {
    throw new Error('useAuthInternal must be used within an AuthProvider')
  }

  return context
}
