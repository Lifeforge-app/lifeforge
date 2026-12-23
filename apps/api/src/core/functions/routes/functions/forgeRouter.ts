import { Router } from 'express'

import type {
  ForgeContract,
  ForgeRouter,
  RouterInput
} from '@lifeforge/server-utils'

import { disableRateLimitForRoute } from '../../../middlewares/rateLimitingMiddleware'
import { registerController } from './controllerLogic'
import { RouteConflictTracker } from './routeConflicts'

function isForgeController(value: unknown): value is ForgeContract {
  return !!(
    value &&
    typeof value === 'object' &&
    '__isForgeContract' in value &&
    (value as Record<string, unknown>).__isForgeContract === true
  )
}

function isRouteNamespace(value: unknown): value is RouterInput {
  return (
    value !== null &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    (Object.getPrototypeOf(value) === Object.prototype ||
      Object.getPrototypeOf(value) === null)
  )
}

/**
 * Pre-validation plan entry: pure data describing what will be mounted.
 * A group is a nested route plan compiled into a generated Express router
 * after validation.
 */
type RoutePlanEntry =
  | {
      type: 'controller'
      routeName: string
      controller: ForgeContract
      method: string
      fullPath: string
      disableRateLimit: boolean
    }
  | {
      type: 'group'
      routeName: string
      target: RoutePlanEntry[]
    }

interface BuildRouterPlanOptions {
  routes: RouterInput
  parentPath: string
  plan: RoutePlanEntry[]
  conflictTracker: RouteConflictTracker
}

function buildRouterPlan({
  routes,
  parentPath,
  plan,
  conflictTracker
}: BuildRouterPlanOptions): void {
  for (const [route, value] of Object.entries(routes)) {
    const routeName = route.replace(/\$/g, '--')
    const currentPath = `${parentPath}/${routeName}`

    if (isForgeController(value)) {
      const config = value.getValue()

      conflictTracker.recordEndpoint(
        config.method.toUpperCase(),
        currentPath,
        config.callerModule
      )

      plan.push({
        type: 'controller',
        routeName,
        controller: value,
        method: config.method,
        fullPath: currentPath,
        disableRateLimit: config.rateLimit === false
      })
    } else if (isRouteNamespace(value)) {
      const nestedPlan: RoutePlanEntry[] = []

      buildRouterPlan({
        routes: value,
        parentPath: currentPath,
        plan: nestedPlan,
        conflictTracker
      })

      plan.push({
        type: 'group',
        routeName,
        target: nestedPlan
      })
    } else {
      throw new Error(
        `Invalid route "${route}" at path "${currentPath}": plain Express Routers ` +
          `and non-Forge route values are not allowed. Define routes with Forge controllers only.`
      )
    }
  }
}

/**
 * Post-validation phase: compiles a validated plan into Express routers,
 * registering controllers in plan order.
 */
function compileRoutePlan(plan: RoutePlanEntry[]): Router {
  const router = Router()

  for (const entry of plan) {
    if (entry.type === 'controller') {
      if (entry.disableRateLimit) {
        disableRateLimitForRoute(entry.method, entry.fullPath)
      }

      registerController(entry.controller, router, entry.routeName)
    } else {
      router.use(`/${entry.routeName}`, compileRoutePlan(entry.target))
    }
  }

  return router
}

/**
 * Registers routes from a ForgeRouter configuration into an Express Router.
 *
 * This function builds a validated mount plan from the route tree first, which
 * detects duplicate API endpoints and throws a single error listing every
 * conflict together with the owning modules. Only once the plan is
 * conflict-free are Express routers and controllers created.
 *
 * It handles two types of route values:
 * - ForgeControllerBuilder instances: Registered directly with their route path
 * - Nested objects: Processed recursively to create nested route structures
 *
 * Any other value (including plain Express Routers) fails loudly during plan
 * validation.
 *
 * @template T - The type of the router input configuration, extending RouterInput
 * @param forgeRouter - The ForgeRouter configuration object containing route definitions
 * @returns An Express Router instance with all routes registered and configured
 *
 * @example
 * ```typescript
 * const routes = {
 *   users: forgeContract.query()...,
 *   posts: {
 *     list: forgeContract.query()...,
 *     create: forgeContract.mutation()...
 *   },
 * };
 * const router = registerRoutes(routes);
 * ```
 */
function registerRoutes<T extends RouterInput>(
  forgeRouter: ForgeRouter<T>
): Router {
  const conflictTracker = new RouteConflictTracker()
  const plan: RoutePlanEntry[] = []

  // Pre-validation phase: build a pure mount plan, recording any conflicts.
  buildRouterPlan({
    routes: forgeRouter,
    parentPath: '',
    plan,
    conflictTracker
  })

  conflictTracker.assertNoConflicts()

  // Post-validation phase: compile the plan into real Express routers.
  return compileRoutePlan(plan)
}

export { registerRoutes }
