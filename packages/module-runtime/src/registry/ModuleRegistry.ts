import {
  assertValidModuleNamespace,
  type Module,
  type ModuleEntry,
  type ModuleManifest,
  type ModuleWidget
} from '@lifeforge/configs'

import type { ResolvedModuleSchema } from './types'

const normalizePath = (value: string): string => value.replace(/\\/g, '/')

/** Resolves the longest registered module directory containing `filePath`. */
function findModulePath(
  entries: Iterable<[string, string]>,
  filePath: string
): string | undefined {
  for (const [moduleDir] of entries) {
    if (filePath === moduleDir || filePath.startsWith(`${moduleDir}/`)) {
      return moduleDir
    }
  }

  return undefined
}

export class ModuleRegistry {
  private registeredModules: ModuleEntry[] = []
  private readonly modulePaths = new Map<string, string>()
  private readonly registeredSchemaParts = new Map<string, ResolvedModuleSchema>()

  register(entry: ModuleEntry, absolutePath?: string): void {
    this.assertNamespaceAvailable(entry, absolutePath)

    const existingIndex = this.registeredModules.findIndex(
      m => m.name === entry.name
    )

    if (existingIndex === -1) {
      this.registeredModules.push(entry)
    } else {
      this.registeredModules[existingIndex] = entry
    }

    if (absolutePath) {
      this.registerPath(absolutePath, entry.id)
    }
  }

  unregister(name: string): void {
    const entry = this.registeredModules.find(m => m.name === name)

    this.registeredModules = this.registeredModules.filter(
      m => m.name !== name
    )

    if (entry) {
      for (const [modPath, modId] of this.modulePaths.entries()) {
        if (modId === entry.id) {
          this.modulePaths.delete(modPath)
        }
      }

      this.unregisterSchemaPart(entry.id)
    }
  }

  isRegistered(name: string): boolean {
    return this.registeredModules.some(m => m.name === name)
  }

  /** Whether a module (by full name or short id) is currently registered. */
  isAvailable(nameOrId: string): boolean {
    return this.registeredModules.some(
      m => m.id === nameOrId || m.name === nameOrId
    )
  }

  get entries(): ModuleEntry[] {
    return [...this.registeredModules]
  }

  get manifests(): ModuleManifest[] {
    return this.registeredModules.map(mod => ({
      name: mod.name,
      id: mod.id,
      namespace: mod.namespace,
      displayName: mod.displayName,
      icon: mod.icon,
      category: mod.category,
      remoteEntryUrl: mod.remoteEntryUrl,
      APIKeyAccess: mod.APIKeyAccess,
      hasProvider: mod.hasProvider,
      hidden: mod.hidden,
      subsection: mod.subsection
    }))
  }

  get list(): Module[] {
    const list: Module[] = []

    for (const mod of this.registeredModules) {
      list.push({
        name: mod.name,
        id: mod.id,
        namespace: mod.namespace,
        displayName: mod.displayName,
        version: mod.version,
        description: mod.description,
        author: mod.author,
        icon: mod.icon,
        category: mod.category
      })
    }

    return list
  }

  get widgets(): ModuleWidget[] {
    const list: ModuleWidget[] = []

    for (const mod of this.registeredModules) {
      list.push(...mod.widgets)
    }

    return list
  }

  /** Registers an absolute module directory against its module id. */
  registerPath(moduleDir: string, id: string): void {
    this.modulePaths.set(normalizePath(moduleDir), id)
  }

  getPath(id: string): string | undefined {
    for (const [modPath, modId] of this.modulePaths.entries()) {
      if (modId === id) {
        return modPath
      }
    }

    return undefined
  }

  /** Resolves the registered module entry that contains `filePath`. */
  getModuleByPath(filePath: string): ModuleEntry | undefined {
    const id = this.getModuleIdByPath(filePath)

    return id ? this.registeredModules.find(m => m.id === id) : undefined
  }

  /**
   * Resolves the official module id for a file inside a registered module. Only
   * matches at a directory boundary so `/modules/foo` never matches a file in
   * `/modules/foo-bar`.
   */
  getModuleIdByPath(filePath: string): string | undefined {
    const normalizedPath = normalizePath(filePath)

    const matches = [...this.modulePaths.entries()].sort(
      ([a], [b]) => b.length - a.length
    )

    const moduleDir = findModulePath(matches, normalizedPath)

    return moduleDir ? this.modulePaths.get(moduleDir) : undefined
  }

  /** Registers a module's drizzle schema part (keyed by module id / 'core'). */
  registerSchemaPart(id: string, part: ResolvedModuleSchema): void {
    this.registeredSchemaParts.set(id, part)
  }

  /** Removes a module's drizzle schema part (no-op for 'core' or unknown ids). */
  unregisterSchemaPart(id: string): void {
    this.registeredSchemaParts.delete(id)
  }

  /** Bare table key -> namespaced key for a module, if it registered one. */
  getModuleKeyMap(id: string): Record<string, string> | undefined {
    return this.registeredSchemaParts.get(id)?.keyMap
  }

  get schemaParts(): readonly ResolvedModuleSchema[] {
    return [...this.registeredSchemaParts.values()]
  }

  private assertNamespaceAvailable(
    entry: ModuleEntry,
    absolutePath?: string
  ): void {
    assertValidModuleNamespace(entry.namespace, entry.name)

    const namespaceConflict = this.registeredModules.find(
      m => m.name !== entry.name && m.namespace === entry.namespace
    )

    if (namespaceConflict) {
      throw new Error(
        `Duplicate module namespace "${entry.namespace}": claimed by both ` +
          `"${namespaceConflict.name}" and "${entry.name}"`
      )
    }

    if (!absolutePath) {
      return
    }

    const directoryName = normalizePath(absolutePath).split('/').pop()

    if (
      directoryName === entry.namespace ||
      [...this.modulePaths.keys()].some(
        modulePath => modulePath.split('/').pop() === entry.namespace
      ) ||
      this.registeredModules.some(
        module => module.name !== entry.name && module.namespace === directoryName
      )
    ) {
      throw new Error(
        `Module namespace "${entry.namespace}" for "${entry.name}" ` +
          `conflicts with module directory name "${directoryName}".`
      )
    }
  }
}

const REGISTRY_INSTANCE_KEY = Symbol.for('lifeforge.module-registry.instance')

const globalObject = globalThis as unknown as Record<
  symbol,
  ModuleRegistry | undefined
>

/**
 * The single shared registry instance. Stored on `globalThis` so that every
 * copy of this package - even when bundled into one consumer while another
 * resolves it from node_modules (e.g. the API bundle inlining it while the
 * external `server-utils`/`drizzle` import it) - shares the same instance.
 */
export const moduleRegistry: ModuleRegistry = (globalObject[
  REGISTRY_INSTANCE_KEY
] ??= new ModuleRegistry())
