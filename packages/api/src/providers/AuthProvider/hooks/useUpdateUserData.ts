import { useCallback } from 'react'

import type { UserData } from '../index'
import { useAuthInternal } from '../internalAuthContext'

const ALLOWED_FIELDS = [
  'username',
  'name',
  'dateOfBirth',
  'avatar',
  'twoFAEnabled',
  'fontFamily',
  'fontScale',
  'theme',
  'color',
  'bgTemp',
  'backdropFilters',
  'language',
  'dashboardLayout',
  'borderRadiusMultiplier',
  'bordered',
  'applyThemeToLogin'
] as const satisfies readonly (keyof UserData)[]

export type UserDataPatch = Partial<
  Pick<UserData, (typeof ALLOWED_FIELDS)[number]>
>

export function useUpdateUserData() {
  const { setUserData } = useAuthInternal()

  const updateUserData = useCallback(
    (patch: UserDataPatch) => {
      const filteredPatch = Object.fromEntries(
        Object.entries(patch).filter(([key]) =>
          (ALLOWED_FIELDS as readonly string[]).includes(key)
        )
      ) as UserDataPatch

      setUserData(oldData =>
        oldData ? { ...oldData, ...filteredPatch } : oldData
      )
    },
    [setUserData]
  )

  return { updateUserData }
}
