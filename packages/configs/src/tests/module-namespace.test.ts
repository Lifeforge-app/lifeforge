import { describe, expect, it } from 'vitest'

import {
  deriveModuleNamespace,
  isValidModuleNamespace,
  toRemoteName
} from '../module-namespace'

describe('deriveModuleNamespace', () => {
  it('strips the npm scope before deriving', () => {
    expect(deriveModuleNamespace('@lifeforge/lifeforge--achievements')).toBe(
      'achievements'
    )
    expect(deriveModuleNamespace('@lifeforge/lifeforge--calendar')).toBe(
      'calendar'
    )
    expect(deriveModuleNamespace('@lifeforge/lifeforge--owntracks')).toBe(
      'owntracks'
    )
  })

  it('prefixes non-official authors with a triple underscore', () => {
    expect(
      deriveModuleNamespace('@lifeforge/melvinchia3636--truckers-log')
    ).toBe('melvinchia3636___truckers_log')
    expect(deriveModuleNamespace('melvinchia3636--invoice-maker')).toBe(
      'melvinchia3636___invoice_maker'
    )
  })

  it('handles unscoped ids', () => {
    expect(deriveModuleNamespace('lifeforge--app')).toBe('app')
    expect(deriveModuleNamespace('dashboard')).toBe('dashboard')
  })
})

describe('isValidModuleNamespace', () => {
  it('accepts safe namespaces', () => {
    expect(isValidModuleNamespace('books_library')).toBe(true)
    expect(isValidModuleNamespace('melvinchia3636___invoice_maker')).toBe(true)
  })

  it('rejects unsafe or overly long namespaces', () => {
    expect(isValidModuleNamespace('')).toBe(false)
    expect(isValidModuleNamespace('Books')).toBe(false)
    expect(isValidModuleNamespace('books/library')).toBe(false)
    expect(isValidModuleNamespace('a'.repeat(65))).toBe(false)
  })
})

describe('toRemoteName', () => {
  it('prefixes the namespace with m_', () => {
    expect(toRemoteName('books_library')).toBe('m_books_library')
  })
})
