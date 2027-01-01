import {
  type Namespace,
  type ProxyTree,
  createForgeProxy
} from '@lifeforge/api'
import type { ModuleConfig } from '@lifeforge/configs'

/**
 * Wraps a module configuration and attaches a type-safe `forgeAPI` proxy plus
 * the namespace holder that the host binds after loading the module.
 */
export default function createForgeModule<TContract>(
  config: ModuleConfig
): ModuleConfig & {
  forgeAPI: ProxyTree<TContract>
  __namespace: Namespace
} {
  const namespace: Namespace = {}

  return {
    ...config,
    __namespace: namespace,
    forgeAPI: createForgeProxy<TContract>(namespace)
  }
}
