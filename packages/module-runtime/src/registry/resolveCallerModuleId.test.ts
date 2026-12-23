import { afterEach, describe, expect, it } from 'vitest'

import { setLoadingModuleId } from './loadingModule'
import { resolveCallerModuleId } from './resolveCallerModuleId'

describe('resolveCallerModuleId', () => {
  afterEach(() => {
    setLoadingModuleId(undefined)
  })

  it('returns the id the loader is currently importing', () => {
    setLoadingModuleId('lifeforge--calendar')

    expect(resolveCallerModuleId()).toBe('lifeforge--calendar')
  })

  it('returns undefined when nothing is being imported', () => {
    expect(resolveCallerModuleId()).toBeUndefined()
  })
})
