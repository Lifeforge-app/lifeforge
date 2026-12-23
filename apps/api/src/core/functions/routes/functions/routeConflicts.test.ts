import { describe, expect, it } from 'vitest'

import { RouteConflictTracker } from './routeConflicts'

function captureConflict(tracker: RouteConflictTracker): Error {
  try {
    tracker.assertNoConflicts()
  } catch (error) {
    return error as Error
  }

  throw new Error('Expected assertNoConflicts to throw')
}

describe('RouteConflictTracker', () => {
  it('does not throw for unique endpoints or same path with different methods', () => {
    const tracker = new RouteConflictTracker()

    tracker.recordEndpoint('GET', '/notes/list', {
      source: 'core',
      id: 'notes'
    })
    tracker.recordEndpoint('POST', '/notes/list', {
      source: 'core',
      id: 'notes'
    })

    expect(() => tracker.assertNoConflicts()).not.toThrow()
  })

  it('counts repeated registrations from the same owner', () => {
    const tracker = new RouteConflictTracker()

    tracker.recordEndpoint('GET', '/notes/list', {
      source: 'core',
      id: 'notes'
    })
    tracker.recordEndpoint('GET', '/notes/list', {
      source: 'core',
      id: 'notes'
    })
    tracker.recordEndpoint('GET', '/notes/list', {
      source: 'core',
      id: 'notes'
    })

    const error = captureConflict(tracker)

    expect(error.name).toBe('RouteConflictError')
    expect(error.message).toBe(
      [
        'Duplicate API routes detected:',
        '  GET /notes/list - registered 3 times in core/notes'
      ].join('\n')
    )
  })

  it('normalizes repeated and trailing slashes before comparing paths', () => {
    const tracker = new RouteConflictTracker()

    tracker.recordEndpoint('GET', '/notes//list/', {
      source: 'core',
      id: 'notes'
    })
    tracker.recordEndpoint('GET', '/notes/list', {
      source: 'core',
      id: 'notes'
    })

    const error = captureConflict(tracker)

    expect(error.message).toBe(
      [
        'Duplicate API routes detected:',
        '  GET /notes/list - registered 2 times in core/notes'
      ].join('\n')
    )
  })

  it('keeps conflicts for different methods and paths independent', () => {
    const tracker = new RouteConflictTracker()

    tracker.recordEndpoint('GET', '/a', { source: 'core', id: 'a' })
    tracker.recordEndpoint('GET', '/a', { source: 'core', id: 'a' })
    tracker.recordEndpoint('POST', '/a', { source: 'core', id: 'a' })
    tracker.recordEndpoint('POST', '/a', { source: 'core', id: 'a' })
    tracker.recordEndpoint('GET', '/b', { source: 'core', id: 'b' })

    const error = captureConflict(tracker)

    expect(error.message).toBe(
      [
        'Duplicate API routes detected:',
        '  GET /a - registered 2 times in core/a',
        '  POST /a - registered 2 times in core/a'
      ].join('\n')
    )
  })

  it('labels unowned controllers as core and uses module ids for module owners', () => {
    const tracker = new RouteConflictTracker()

    tracker.recordEndpoint('GET', '/root')
    tracker.recordEndpoint('GET', '/root')
    tracker.recordEndpoint('GET', '/notes/list', {
      source: 'app',
      id: 'lifeforge--notes'
    })
    tracker.recordEndpoint('GET', '/notes/list', {
      source: 'app',
      id: 'lifeforge--notes'
    })

    const error = captureConflict(tracker)

    expect(error.message).toBe(
      [
        'Duplicate API routes detected:',
        '  GET /root - registered 2 times in core',
        '  GET /notes/list - registered 2 times in lifeforge--notes'
      ].join('\n')
    )
  })
})
