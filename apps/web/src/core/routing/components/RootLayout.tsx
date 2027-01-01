import { ModuleMetadataProvider } from '@lifeforge/federation'
import { ErrorBoundary } from 'react-error-boundary'
import { Outlet, useLocation, useMatches } from 'react-router'

import { ErrorScreen, Flex, ModalManager } from '@lifeforge/ui'

import useTitleEffect from '../hooks/useTitleEffect'
import Sidebar from './Sidebar/Sidebar'

interface ModuleRouteHandle {
  moduleMetadata?: {
    name?: string
    icon: string
    title: string
  }
}

function RootLayout() {
  const location = useLocation()
  const matches = useMatches()
  useTitleEffect()

  const moduleMetadata = [...matches]
    .reverse()
    .map(match => (match.handle as ModuleRouteHandle | undefined)?.moduleMetadata)
    .find(Boolean)

  return (
    <>
      <Sidebar />
      <Flex
        direction="column"
        height="100%"
        minHeight="0"
        minWidth="0"
        ml={{
          base: 'none',
          sm: '3xl',
          lg: 'none'
        }}
        overflow="hidden"
        position="relative"
        width="100%"
      >
        <ErrorBoundary
          key={location.pathname}
          fallback={<ErrorScreen message="An unexpected error occurred." />}
          resetKeys={[location.pathname]}
        >
          <Outlet />
        </ErrorBoundary>
      </Flex>
      <ModuleMetadataProvider value={moduleMetadata}>
        <ModalManager />
      </ModuleMetadataProvider>
    </>
  )
}

export default RootLayout
