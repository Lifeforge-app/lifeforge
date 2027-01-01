import { Router } from 'express'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { registerRoutes } from './forgeRouter'

const REGISTERED_CONTROLLERS = vi.hoisted(
  () =>
    [] as {
      method: string
      routeName: string
      callerModule?: { source: string; id: string }
    }[]
)

vi.mock('./controllerLogic', () => ({
  registerController: (
    controller: {
      getValue: () => {
        method: string
        callerModule?: { source: string; id: string }
      }
    },
    _router: unknown,
    routeName: string
  ) => {
    const config = controller.getValue()

    REGISTERED_CONTROLLERS.push({
      method: config.method,
      routeName,
      callerModule: config.callerModule
    })
  }
}))

vi.mock('../../../middlewares/rateLimitingMiddleware', () => ({
  disableRateLimitForRoute: vi.fn()
}))

type FakeControllerOptions = {
  method?: 'get' | 'post'
  callerModule?: { source: string; id: string }
}

function controller(options: FakeControllerOptions = {}) {
  return {
    __isForgeContract: true as const,
    getValue: () => ({
      method: options.method ?? 'get',
      rateLimit: true,
      callerModule: options.callerModule
    })
  }
}

describe('registerRoutes', () => {
  beforeEach(() => {
    REGISTERED_CONTROLLERS.length = 0
  })

  it('throws a RouteConflictError before mounting on duplicate endpoints', () => {
    const routes = {
      modules: {
        'notes/': {
          list: controller({
            callerModule: { source: 'app', id: 'lifeforge--notes' }
          })
        },
        notes: {
          list: controller({
            callerModule: { source: 'core', id: 'modules' }
          })
        }
      }
    }

    let caught: unknown

    try {
      registerRoutes(routes as never)
    } catch (error) {
      caught = error
    }

    expect(caught).toBeInstanceOf(Error)
    expect((caught as Error).name).toBe('RouteConflictError')
    expect((caught as Error).message).toBe(
      [
        'Duplicate API routes detected:',
        '  GET /modules/notes/list - registered 2 times in lifeforge--notes'
      ].join('\n')
    )
    expect(REGISTERED_CONTROLLERS).toHaveLength(0)
  })

  it('reports normalized paths with $ keys rewritten to --', () => {
    const routes = {
      events: {
        $item: controller({
          callerModule: { source: 'core', id: 'events' }
        }),
        '--item': controller({
          callerModule: { source: 'core', id: 'events' }
        })
      }
    }

    expect(() => registerRoutes(routes as never)).toThrowError(
      'GET /events/--item - registered 2 times in core/events'
    )
  })

  it('rejects plain Express Router instances', () => {
    const routes = {
      custom: Router(),
      notes: {
        list: controller({
          callerModule: { source: 'core', id: 'notes' }
        })
      }
    }

    expect(() => registerRoutes(routes as never)).toThrowError(
      /Invalid route "custom" at path "\/custom": plain Express Routers/
    )
    expect(REGISTERED_CONTROLLERS).toHaveLength(0)
  })

  it('rejects non-controller primitive route values', () => {
    const routes = {
      broken: 'not-a-route'
    }

    expect(() => registerRoutes(routes as never)).toThrowError(
      /Invalid route "broken" at path "\/broken"/
    )
    expect(REGISTERED_CONTROLLERS).toHaveLength(0)
  })

  it('does not leak state between registerRoutes calls', () => {
    const routes = {
      notes: {
        list: controller({
          callerModule: { source: 'core', id: 'notes' }
        })
      }
    }

    expect(() => registerRoutes(routes as never)).not.toThrow()
    expect(() => registerRoutes(routes as never)).not.toThrow()
  })
})
