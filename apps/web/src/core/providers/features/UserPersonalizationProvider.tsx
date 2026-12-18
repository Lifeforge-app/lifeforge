import { useEffect, useState } from 'react'

import { useAuth } from '@lifeforge/api'
import type { UserData } from '@lifeforge/api'
import { toast } from '@lifeforge/ui'
import {
  type IBackdropFilters,
  type IDashboardLayout,
  usePersonalization
} from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

import { UserPersonalizationContext } from './UserPersonalizationContext'

async function syncUserData(
  data: Record<string, unknown>,
  setUserData: React.Dispatch<React.SetStateAction<UserData | null>>
) {
  try {
    await forgeAPI.user.personalization.updatePersonalization.mutate({
      data
    })

    setUserData(oldData => {
      if (!oldData) return oldData

      return { ...oldData, ...data }
    })
  } catch {
    toast.error('Failed to update personalization settings')
  }
}

function UserPersonalizationProvider({
  children
}: {
  children: React.ReactNode
}) {
  const { userData, setUserData } = useAuth()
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
    await syncUserData({ fontFamily: font }, setUserData)
  }

  async function changeFontScale(scale: number) {
    setFontScale(scale)
    await syncUserData({ fontScale: scale }, setUserData)
  }

  async function changeTheme(theme: 'light' | 'dark' | 'system') {
    setTheme(theme)
    await syncUserData({ theme }, setUserData)
  }

  async function changeThemeColor(color: string) {
    setRawThemeColor(color)
    await syncUserData({ color: color.replace('theme-', '') }, setUserData)
  }

  async function changeBgTemp(color: string) {
    setBgTemp(color)
    await syncUserData({ bgTemp: color.replace('bg-', '') }, setUserData)
  }

  async function changeBackdropFilters(filters: IBackdropFilters) {
    setBackdropFilters(filters)
    await syncUserData({ backdropFilters: filters }, setUserData)
  }

  async function changeLanguage(language: string) {
    setLanguage(language)
    await syncUserData({ language }, setUserData)
  }

  async function changeDashboardLayout(layout: IDashboardLayout) {
    setDashboardLayout(layout)
    await syncUserData({ dashboardLayout: layout }, setUserData)
  }

  async function changeBorderRadiusMultiplier(multiplier: number) {
    setBorderRadiusMultiplier(multiplier)
    await syncUserData({ borderRadiusMultiplier: multiplier }, setUserData)
  }

  async function changeBordered(bordered: boolean) {
    setBordered(bordered)
    await syncUserData({ bordered }, setUserData)
  }

  async function changeApplyThemeToLogin(applyThemeToLogin: boolean) {
    setApplyThemeToLogin(applyThemeToLogin)
    await syncUserData({ applyThemeToLogin }, setUserData)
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
