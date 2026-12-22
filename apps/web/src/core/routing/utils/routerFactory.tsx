import { Navigate, type RouteObject } from 'react-router'

import type { ModuleGroup } from '@lifeforge/configs'
import { LoadingScreen, NotFoundScreen } from '@lifeforge/ui'

import Auth from '@/system/auth'
import ResetPasswordPage from '@/system/auth/pages/ResetPasswordPage'

import { PublicSharePage } from '../components/PublicSharePage'
import RootLayout from '../components/RootLayout'
import RouteErrorScreen from '../components/RouteErrorScreen'
import { createModuleRoute } from './routeBuilder'

interface CreateRouterConfigOptions {
  routes: ModuleGroup[]
  loadingMessage: string
}

/**
 * Component for handling dashboard redirects with query parameters
 */
export function DashboardRedirectHandler() {
  const searchParams = new URLSearchParams(window.location.search)

  const redirect = searchParams.get('redirect')

  if (redirect) {
    return <Navigate replace to={redirect} />
  }

  return <Navigate replace to="/dashboard" />
}

export function AuthRedirectHandler() {
  const { pathname, search, hash } = window.location

  const fullPath = `${pathname}${search}${hash}`

  return (
    <Navigate replace to={`/auth?redirect=${encodeURIComponent(fullPath)}`} />
  )
}

/**
 * Creates the main router configuration based on authentication state
 */
export async function createRouterConfig({
  routes,
  loadingMessage
}: CreateRouterConfigOptions): Promise<RouteObject[]> {
  const allItems = routes.flatMap(category => category.items)

  const resolvedItems = await Promise.all(
    allItems.map(async item => {
      const disabled =
        typeof item.disabled === 'function'
          ? await item.disabled()
          : item.disabled

      return { ...item, disabled }
    })
  )

  const enabledItems = resolvedItems.filter(item => !item.disabled)

  const moduleRoutes = enabledItems.flatMap(item =>
    createModuleRoute(item, loadingMessage)
  )

  return [
    {
      path: '/share/:moduleName/*',
      element: <PublicSharePage />
    },
    {
      path: '/reset-password',
      element: <ResetPasswordPage />
    },
    {
      path: '/',
      ErrorBoundary: RouteErrorScreen,
      element: <RootLayout />,
      children: [
        ...moduleRoutes,
        {
          path: '/auth/*',
          element: <DashboardRedirectHandler />
        },
        {
          path: '/',
          element: <Navigate replace to="/dashboard" />
        },
        {
          path: '*',
          element: <NotFoundScreen />
        }
      ]
    }
  ]
}

/**
 * Creates authentication-only router configuration
 */
export function createAuthRouterConfig(): RouteObject[] {
  return [
    {
      path: '/share/:moduleName/*',
      element: <PublicSharePage />
    },
    {
      path: '/reset-password',
      element: <ResetPasswordPage />
    },
    {
      path: '/',
      element: <Auth />
    },
    {
      path: '/auth',
      element: <Auth />
    },
    {
      path: '*',
      element: <AuthRedirectHandler />
    }
  ]
}

/**
 * Creates a loading screen configuration for when session token is being verified
 */
export function createAuthLoadingConfig(): RouteObject[] {
  return [
    {
      path: '*',
      element: <LoadingScreen message="Loading data..." />
    }
  ]
}
