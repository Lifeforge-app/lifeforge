import { useEffect, useState } from 'react'

import { useAuth, useUpdateUserData } from '@lifeforge/api'
import type { UserDataPatch } from '@lifeforge/api'
import { toast } from '@lifeforge/ui'
import {
  type IBackdropFilters,
  type IDashboardLayout,
  usePersonalization
} from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

import { UserPersonalizationContext } from './UserPersonalizationContext'

type PersonalizationInput = NonNullable<
  Parameters<
    typeof forgeAPI.user.personalization.updatePersonalization.mutate
  >[0]
>['data']

async function syncUserData(
  patch: UserDataPatch,
  updateUserData: (patch: UserDataPatch) => void
) {
  try {
    await forgeAPI.user.personalization.updatePersonalization.mutate({
      data: {
        ...patch.appearance,
        ...patch.preferences
      } as PersonalizationInput
    })

    updateUserData(patch)
  } catch {
    toast.error('Failed to update personalization settings')
  }
}

function UserPersonalizationProvider({
  children
}: {
  children: React.ReactNode
}) {
  const { userData } = useAuth()
  const { updateUserData } = useUpdateUserData()
  const [applyThemeToLogin, setApplyThemeToLogin] = useState(false)

  const {
    setFontFamily,
    setTheme,
    setRawThemeColor,
    setBgTemp,
    setBackdropFilters,
    setLanguage,
    setDashboardLayout,
    setFontScale,
    setBgImage,
    setBorderRadiusMultiplier,
    setBordered
  } = usePersonalization()

  async function changeFontFamily(font: string) {
    setFontFamily(font)
    await syncUserData({ appearance: { fontFamily: font } }, updateUserData)
  }

  async function changeFontScale(scale: number) {
    setFontScale(scale)
    await syncUserData({ appearance: { fontScale: scale } }, updateUserData)
  }

  async function changeTheme(theme: 'light' | 'dark' | 'system') {
    setTheme(theme)
    await syncUserData({ appearance: { theme } }, updateUserData)
  }

  async function changeThemeColor(color: string) {
    setRawThemeColor(color)
    await syncUserData(
      { appearance: { color: color.replace('theme-', '') } },
      updateUserData
    )
  }

  async function changeBgTemp(color: string) {
    setBgTemp(color)
    await syncUserData(
      { appearance: { bgTemp: color.replace('bg-', '') } },
      updateUserData
    )
  }

  async function changeBackdropFilters(filters: IBackdropFilters) {
    setBackdropFilters(filters)
    await syncUserData(
      {
        appearance: {
          backdropFilters: filters as unknown as Record<string, unknown>
        }
      },
      updateUserData
    )
  }

  async function changeLanguage(language: string) {
    setLanguage(language)
    await syncUserData({ preferences: { language } }, updateUserData)
  }

  async function changeDashboardLayout(layout: IDashboardLayout) {
    setDashboardLayout(layout)
    await syncUserData(
      { preferences: { dashboardLayout: layout } },
      updateUserData
    )
  }

  async function changeBorderRadiusMultiplier(multiplier: number) {
    setBorderRadiusMultiplier(multiplier)
    await syncUserData(
      { appearance: { borderRadiusMultiplier: multiplier } },
      updateUserData
    )
  }

  async function changeBordered(bordered: boolean) {
    setBordered(bordered)
    await syncUserData({ appearance: { bordered } }, updateUserData)
  }

  async function changeApplyThemeToLogin(applyThemeToLogin: boolean) {
    setApplyThemeToLogin(applyThemeToLogin)
    await syncUserData(
      { appearance: { applyThemeToLogin } },
      updateUserData
    )
  }

  useEffect(() => {
    if (!userData) return

    setTheme(userData.appearance.theme)

    if (userData.appearance.color) {
      setRawThemeColor(
        userData.appearance.color.startsWith('#')
          ? userData.appearance.color
          : `theme-${userData.appearance.color}`
      )
    }

    if (userData.appearance.bgTemp) {
      setBgTemp(
        userData.appearance.bgTemp.startsWith('#')
          ? userData.appearance.bgTemp
          : `bg-${userData.appearance.bgTemp}`
      )
    }

    if (userData.appearance.backdropFilters) {
      setBackdropFilters(
        userData.appearance.backdropFilters as unknown as IBackdropFilters
      )
    }

    if (userData.appearance.bgImage) {
      setBgImage(
        forgeAPI.getMedia({
          key: userData.appearance.bgImage.key
        })
      )
    }

    if (userData.preferences.language) {
      setLanguage(userData.preferences.language)
    }

    if (userData.preferences.dashboardLayout) {
      setDashboardLayout(
        userData.preferences.dashboardLayout as IDashboardLayout
      )
    }

    if (userData.appearance.fontFamily) {
      setFontFamily(userData.appearance.fontFamily)
    }

    setFontScale(userData.appearance.fontScale)

    setBorderRadiusMultiplier(userData.appearance.borderRadiusMultiplier)

    setBordered(userData.appearance.bordered)

    setApplyThemeToLogin(userData.appearance.applyThemeToLogin)
  }, [userData])

  return (
    <UserPersonalizationContext
      value={{
        changeFontFamily,
        changeFontScale,
        changeTheme,
        changeThemeColor,
        changeBgTemp,
        changeBackdropFilters,
        changeLanguage,
        changeDashboardLayout,
        changeBorderRadiusMultiplier,
        changeBordered,
        applyThemeToLogin,
        changeApplyThemeToLogin
      }}
    >
      {children}
    </UserPersonalizationContext>
  )
}

export default UserPersonalizationProvider

export { useUserPersonalization } from './UserPersonalizationContext'
