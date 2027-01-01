import chalk from 'chalk'

/**
 * Identifies the module or core library that owns a controller.
 */
export interface CallerModule {
  source: string
  id: string
}

interface EndpointRecord {
  method: string
  path: string
  owner: string
  count: number
}

class RouteConflictError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'RouteConflictError'
  }
}

/**
 * Collapses repeated slashes and removes a trailing slash (except for the root path).
 */
function normalizeRoutePath(routePath: string): string {
  const normalized = routePath.replace(/\/+/g, '/')

  return normalized.length > 1 && normalized.endsWith('/')
    ? normalized.slice(0, -1)
    : normalized
}

/**
 * Formats an owner label for conflict messages.
 */
function formatRouteOwner(callerModule?: CallerModule): string {
  if (!callerModule) {
    return 'core'
  }

  return callerModule.source === 'core'
    ? `core/${callerModule.id}`
    : callerModule.id
}

function formatConflictMessage(record: EndpointRecord): string {
  const route = `${chalk.bold.yellow(record.method)} ${chalk.yellow(record.path)}`

  return `  ${route} ${chalk.dim('- registered')} ${chalk.bold(record.count)} ${chalk.dim(
    'times in'
  )} ${chalk.cyan(record.owner)}`
}

/**
 * Builds the multi-line error message listing every duplicate endpoint.
 */
function buildConflictMessage(records: EndpointRecord[]): string {
  return [
    chalk.red.bold('Duplicate API routes detected:'),
    ...records.map(formatConflictMessage)
  ].join('\n')
}

/**
 * Tracks planned endpoints while a route plan is being built, collecting
 * conflicts instead of letting Express silently shadow routes.
 */
export class RouteConflictTracker {
  private readonly endpoints = new Map<string, EndpointRecord>()

  /**
   * Records a planned endpoint and flags it when it is reached more than once,
   * either by different controllers or by the same owner.
   *
   * @param method - The HTTP method (uppercase)
   * @param routePath - The resolved full route path
   * @param callerModule - The module or core library that owns the controller
   */
  recordEndpoint(
    method: string,
    routePath: string,
    callerModule?: CallerModule
  ): void {
    const normalizedPath = normalizeRoutePath(routePath)
    const endpointKey = `${method} ${normalizedPath}`
    const owner = formatRouteOwner(callerModule)
    const existing = this.endpoints.get(endpointKey)

    if (!existing) {
      this.endpoints.set(endpointKey, {
        method,
        path: normalizedPath,
        owner,
        count: 1
      })

      return
    }

    existing.count++
  }

  /**
   * Throws a `RouteConflictError` listing every collected endpoint conflict.
   */
  assertNoConflicts(): void {
    const records = [...this.endpoints.values()].filter(
      record => record.count > 1
    )

    if (records.length === 0) {
      return
    }

    throw new RouteConflictError(buildConflictMessage(records))
  }
}
