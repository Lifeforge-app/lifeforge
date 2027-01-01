import { useCallback } from 'react'

import type { UserData } from '../index'
import { useAuthInternal } from '../internalAuthContext'

const ALLOWED_FIELDS = {
  identity: ['username', 'name', 'dateOfBirth', 'avatar'],
  appearance: [
    'fontFamily',
    'fontScale',
    'theme',
    'color',
    'bgTemp',
    'backdropFilters',
    'borderRadiusMultiplier',
    'bordered',
    'applyThemeToLogin'
  ],
  preferences: ['language', 'dashboardLayout', 'lockedModules'],
  security: ['twoFAEnabled']
} as const satisfies {
  [K in keyof UserData]: readonly (keyof UserData[K])[]
}

type UserDataGroup = keyof typeof ALLOWED_FIELDS

export type UserDataPatch = {
  identity?: Partial<
    Pick<UserData['identity'], (typeof ALLOWED_FIELDS.identity)[number]>
  >
  appearance?: Partial<
    Pick<UserData['appearance'], (typeof ALLOWED_FIELDS.appearance)[number]>
  >
  preferences?: Partial<
    Pick<UserData['preferences'], (typeof ALLOWED_FIELDS.preferences)[number]>
  >
  security?: Partial<
    Pick<UserData['security'], (typeof ALLOWED_FIELDS.security)[number]>
  >
}

function sanitizeGroup<K extends UserDataGroup>(
  group: K,
  patch: UserDataPatch[K]
): UserDataPatch[K] {
  if (!patch) return undefined

  const allowedFields = ALLOWED_FIELDS[group] as readonly string[]
  const entries = Object.entries(patch).filter(
    ([key, value]) => value !== undefined && allowedFields.includes(key)
  )

  return entries.length > 0
    ? (Object.fromEntries(entries) as UserDataPatch[K])
    : undefined
}

export function useUpdateUserData() {
  const { setUserData } = useAuthInternal()

  const updateUserData = useCallback(
    (patch: UserDataPatch) => {
      const identity = sanitizeGroup('identity', patch.identity)
      const appearance = sanitizeGroup('appearance', patch.appearance)
      const preferences = sanitizeGroup('preferences', patch.preferences)
      const security = sanitizeGroup('security', patch.security)

      setUserData(oldData =>
        oldData
          ? {
              identity: { ...oldData.identity, ...identity },
              appearance: { ...oldData.appearance, ...appearance },
              preferences: { ...oldData.preferences, ...preferences },
              security: { ...oldData.security, ...security }
            }
          : oldData
      )
    },
    [setUserData]
  )

  return { updateUserData }
}
