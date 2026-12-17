import { type ComponentType, Suspense, useEffect, useState } from 'react'
import { useParams } from 'react-router'

import type { ModuleConfig } from '@lifeforge/configs'
import {
  ModuleMetadataProvider,
  loadRemoteModuleConfig
} from '@lifeforge/federation'
import { ErrorScreen, Flex, LoadingScreen, NotFoundScreen } from '@lifeforge/ui'

import { devModeImports, devModePkgs } from '@/core/utils/devModeImports'
import { installDevSharedModules } from '@/core/utils/devSharedModules'

interface LoadedShareModule {
  Component: ComponentType
  icon: string
  name: string
  title: string
}

const MODULE_NAME_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/

async function getRemoteId(moduleName: string): Promise<string> {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(`@lifeforge/${moduleName}`)
  )

  return Array.from(new Uint8Array(digest))
    .map(byte => byte.toString(16).padStart(2, '0'))
    .join('')
}

export function PublicSharePage() {
  const { moduleName = '' } = useParams()
  const [shareModule, setShareModule] = useState<LoadedShareModule | null>(null)
  const [error, setError] = useState<'notFound' | string | null>(null)

  useEffect(() => {
    let cancelled = false

    setShareModule(null)
    setError(null)

    if (!MODULE_NAME_REGEX.test(moduleName)) {
      setError('notFound')

      return
    }

    void (async () => {
      try {
        installDevSharedModules()

        const name = `@lifeforge/${moduleName}`
        const remoteId = await getRemoteId(moduleName)
        const mod = {
          name,
          id: moduleName,
          remoteId,
          displayName: moduleName,
          icon: 'tabler:puzzle',
          category: '',
          remoteEntryUrl: `/modules/${moduleName}/remoteEntry.js`,
          hasProvider: false
        }

        const config: ModuleConfig = await loadRemoteModuleConfig(
          mod,
          devModeImports,
          devModePkgs
        )

        if (!config.share) {
          if (!cancelled) setError('notFound')

          return
        }

        const Component = config.share

        if (!cancelled) {
          setShareModule({
            Component,
            icon: mod.icon,
            name,
            title: moduleName
          })
        }
      } catch {
        if (!cancelled) setError('notFound')
      }
    })()

    return () => {
      cancelled = true
    }
  }, [moduleName])

  if (error === 'notFound') {
    return (
      <Flex width="100%" height="100%" overflowY="auto">
        <NotFoundScreen />
      </Flex>
    )
  }

  if (error) {
    return (
      <Flex width="100%" height="100%" overflowY="auto">
        <ErrorScreen message={error} />
      </Flex>
    )
  }

  if (!shareModule) {
    return <LoadingScreen message="Loading shared content..." />
  }

  const ShareComponent = shareModule.Component

  return (
    <ModuleMetadataProvider
      value={{
        name: shareModule.name,
        icon: shareModule.icon,
        title: shareModule.title
      }}
    >
      <Suspense
        fallback={<LoadingScreen message="Loading shared content..." />}
      >
        <ShareComponent />
      </Suspense>
    </ModuleMetadataProvider>
  )
}
