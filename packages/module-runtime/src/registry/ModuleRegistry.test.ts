import { describe, expect, it } from 'vitest'

import { type ModuleEntry, deriveModuleNamespace } from '@lifeforge/configs'

import { ModuleRegistry } from './ModuleRegistry'

const entry = (name: string): ModuleEntry =>
  ({
    name,
    id: name.replace(/^@lifeforge\//, ''),
    namespace: deriveModuleNamespace(name)
  }) as ModuleEntry

describe('ModuleRegistry path resolution', () => {
  it('resolves the module id only at a directory boundary', () => {
    const registry = new ModuleRegistry()

    registry.register(
      entry('@lifeforge/lifeforge--foo'),
      '/repo/modules/lifeforge--foo'
    )
    registry.register(
      entry('@lifeforge/lifeforge--foo-bar'),
      '/repo/modules/lifeforge--foo-bar'
    )

    expect(
      registry.getModuleIdByPath('/repo/modules/lifeforge--foo-bar/server/index.ts')
    ).toBe('lifeforge--foo-bar')

    expect(
      registry.getModuleIdByPath('/repo/modules/lifeforge--foo/server/index.ts')
    ).toBe('lifeforge--foo')
  })

  it('returns undefined for paths outside any module', () => {
    const registry = new ModuleRegistry()

    expect(
      registry.getModuleIdByPath('/repo/packages/drizzle/src/index.ts')
    ).toBeUndefined()
  })

  it('maps a module id back to its path', () => {
    const registry = new ModuleRegistry()

    registry.register(
      entry('@lifeforge/lifeforge--bar'),
      '/repo/modules/lifeforge--bar'
    )

    expect(registry.getPath('lifeforge--bar')).toBe(
      '/repo/modules/lifeforge--bar'
    )
  })

  it('rejects duplicate module namespaces', () => {
    const registry = new ModuleRegistry()

    registry.register(entry('@lifeforge/lifeforge--baz-qux'))

    expect(() =>
      registry.register(entry('@lifeforge/lifeforge--baz_qux'))
    ).toThrowError(/Duplicate module namespace "baz_qux"/)
  })
})

describe('ModuleRegistry schema parts', () => {
  it('registers and resolves a schema part by the short module id', () => {
    const registry = new ModuleRegistry()

    registry.registerSchemaPart('lifeforge--baz', {
      tables: {},
      relations: () => ({}),
      keyMap: { items: 'baz__items' }
    })

    expect(registry.getModuleKeyMap('lifeforge--baz')).toEqual({
      items: 'baz__items'
    })
  })

  it('removes the schema part on unregister (keyed by short id)', () => {
    const registry = new ModuleRegistry()

    registry.register(
      entry('@lifeforge/lifeforge--baz'),
      '/repo/modules/lifeforge--baz'
    )
    registry.registerSchemaPart('lifeforge--baz', {
      tables: {},
      relations: () => ({}),
      keyMap: { items: 'baz__items' }
    })

    registry.unregister('@lifeforge/lifeforge--baz')

    expect(registry.getModuleKeyMap('lifeforge--baz')).toBeUndefined()
  })
})
