import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'

import { usePersonalization } from '@lifeforge/ui'

import forgeAPI from '@/core/utils/forgeAPI'

interface LoginTheme {
  theme: 'system' | 'light' | 'dark'
  color: string
  bgTemp: string
  fontFamily: string
  fontScale: number
  borderRadiusMultiplier: number
  bordered: boolean
  language: string
}

const DEFAULT_LOGIN_THEME: LoginTheme = {
  theme: 'system',
  color: '',
  bgTemp: '',
  fontFamily: 'Onest',
  fontScale: 1,
  borderRadiusMultiplier: 1,
  bordered: false,
  language: 'en'
}

function LoginThemeApplier({
  theme,
  children
}: {
  theme: LoginTheme
  children: React.ReactNode
}) {
  const [ready, setReady] = useState(false)

  const {
    setTheme,
    setRawThemeColor,
    setBgTemp,
    setFontFamily,
    setFontScale,
    setBorderRadiusMultiplier,
    setBordered,
    setLanguage,
    setBgImage
  } = usePersonalization()

  useEffect(() => {
    setTheme(theme.theme)
    setRawThemeColor(
      !theme.color
        ? 'theme-lime'
        : theme.color.startsWith('#')
          ? theme.color
          : `theme-${theme.color}`
    )
    setBgTemp(
      !theme.bgTemp
        ? 'bg-neutral'
        : theme.bgTemp.startsWith('#')
          ? theme.bgTemp
          : `bg-${theme.bgTemp}`
    )
    setFontFamily(theme.fontFamily)
    setFontScale(theme.fontScale)
    setBorderRadiusMultiplier(theme.borderRadiusMultiplier)
    setBordered(theme.bordered)
    setLanguage(theme.language)
    setBgImage('')
    setReady(true)
  }, [theme])

  if (!ready) return null

  return children
}

function LoginThemeGate({ children }: { children: React.ReactNode }) {
  const loginThemeQuery = useQuery({
    ...forgeAPI.user.personalization.loginTheme.queryOptions(),
    gcTime: 0,
    retry: false
  })

  if (loginThemeQuery.status === 'pending') return null

  return (
    <LoginThemeApplier theme={loginThemeQuery.data ?? DEFAULT_LOGIN_THEME}>
      {children}
    </LoginThemeApplier>
  )
}

export default LoginThemeGate
