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

type PersonalizationPatch = {
  fontFamily?: string
  fontScale?: number
  theme?: string
  color?: string
  bgTemp?: string
  backdropFilters?: IBackdropFilters
  language?: string
  dashboardLayout?: IDashboardLayout
  borderRadiusMultiplier?: number
  bordered?: boolean
  applyThemeToLogin?: boolean
}

type PersonalizationInput = NonNullable<
  Parameters<
    typeof forgeAPI.user.personalization.updatePersonalization.mutate
  >[0]
>['data']

async function syncUserData(
  data: PersonalizationPatch,
  updateUserData: (patch: UserDataPatch) => void
) {
  try {
    await forgeAPI.user.personalization.updatePersonalization.mutate({
      data: data as PersonalizationInput
    })

    updateUserData(data as UserDataPatch)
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
    await syncUserData({ fontFamily: font }, updateUserData)
  }

  async function changeFontScale(scale: number) {
    setFontScale(scale)
    await syncUserData({ fontScale: scale }, updateUserData)
  }

  async function changeTheme(theme: 'light' | 'dark' | 'system') {
    setTheme(theme)
    await syncUserData({ theme }, updateUserData)
  }

  async function changeThemeColor(color: string) {
    setRawThemeColor(color)
    await syncUserData({ color: color.replace('theme-', '') }, updateUserData)
  }

  async function changeBgTemp(color: string) {
    setBgTemp(color)
    await syncUserData({ bgTemp: color.replace('bg-', '') }, updateUserData)
  }

  async function changeBackdropFilters(filters: IBackdropFilters) {
    setBackdropFilters(filters)
    await syncUserData({ backdropFilters: filters }, updateUserData)
  }

  async function changeLanguage(language: string) {
    setLanguage(language)
    await syncUserData({ language }, updateUserData)
  }

  async function changeDashboardLayout(layout: IDashboardLayout) {
    setDashboardLayout(layout)
    await syncUserData({ dashboardLayout: layout }, updateUserData)
  }

  async function changeBorderRadiusMultiplier(multiplier: number) {
    setBorderRadiusMultiplier(multiplier)
    await syncUserData({ borderRadiusMultiplier: multiplier }, updateUserData)
  }

  async function changeBordered(bordered: boolean) {
    setBordered(bordered)
    await syncUserData({ bordered }, updateUserData)
  }

  async function changeApplyThemeToLogin(applyThemeToLogin: boolean) {
    setApplyThemeToLogin(applyThemeToLogin)
    await syncUserData({ applyThemeToLogin }, updateUserData)
  }

  useEffect(() => {
    if (!userData) return

    setTheme(userData.theme)

    if (userData.color) {
      setRawThemeColor(
        userData.color.startsWith('#')
          ? userData.color
          : `theme-${userData.color}`
      )
    }

    if (userData.bgTemp) {
      setBgTemp(
        userData.bgTemp.startsWith('#')
          ? userData.bgTemp
          : `bg-${userData.bgTemp}`
      )
    }

    if (userData.backdropFilters) {
      setBackdropFilters(
        userData.backdropFilters as unknown as IBackdropFilters
      )
    }

    if (userData.bgImage) {
      setBgImage(
        forgeAPI.getMedia({
          key: userData.bgImage.key
        })
      )
    }

    if (userData.language) {
      setLanguage(userData.language)
    }

    if (userData.dashboardLayout) {
      setDashboardLayout(userData.dashboardLayout as IDashboardLayout)
    }

    if (userData.fontFamily) {
      setFontFamily(userData.fontFamily)
    }

    setFontScale(userData.fontScale)

    setBorderRadiusMultiplier(userData.borderRadiusMultiplier)

    setBordered(userData.bordered)

    setApplyThemeToLogin(userData.applyThemeToLogin)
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
