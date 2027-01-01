import { eq } from 'drizzle-orm'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import type { Request } from 'express'

import { createCache } from '@/core/functions/cache'
import type { StepUpScope } from '@/lib/auth/schemas/stepUp'
import { users } from '@/lib/user/schema.drizzle'

/**
 * Manages per-module lock settings and short-lived step-up verification grants.
 */
export class ModuleLockService {
  private readonly CACHE_KEY = 'locked-modules'

  private readonly PAGE_SESSION_HEADER = 'x-page-session'

  private readonly MODULE_UNLOCK_TTL_SECONDS = 60 * 24 * 60 * 60

  private readonly CONFIG_GRANT_TTL_SECONDS = 5 * 60

  private readonly lockedModulesCache = createCache<string[]>('module-locks', {
    stdTTL: 300
  })

  private readonly verifiedCache = createCache<boolean>('module-lock-verified')

  /**
   * Builds a cache key that binds a verification grant to the login session,
   * page session, scope, and optional module.
   */
  private getVerificationKey(params: {
    sessionId: string
    pageSessionId: string | null
    scope: StepUpScope
    moduleId?: string
  }): string {
    return [
      params.sessionId,
      params.pageSessionId ?? '',
      params.scope,
      params.moduleId ?? ''
    ].join(':')
  }

  /**
   * Reads the page session ID sent by the client with each request.
   */
  getPageSessionId(req: Request): string | null {
    const value = req.headers[this.PAGE_SESSION_HEADER]

    return typeof value === 'string' && value.length > 0 ? value : null
  }

  /**
   * Records a successful step-up verification for the current login session,
   * page session, and scope.
   */
  markModuleVerified(params: {
    sessionId: string
    pageSessionId: string
    scope: StepUpScope
    moduleId?: string
  }): void {
    this.verifiedCache.set(
      this.getVerificationKey(params),
      true,
      params.scope === 'config'
        ? this.CONFIG_GRANT_TTL_SECONDS
        : this.MODULE_UNLOCK_TTL_SECONDS
    )
  }

  /**
   * Checks whether the current login and page sessions have an active
   * step-up grant for the given scope.
   */
  isModuleVerified(params: {
    sessionId: string
    pageSessionId: string | null
    scope: StepUpScope
    moduleId?: string
  }): boolean {
    if (!params.pageSessionId) return false

    return this.verifiedCache.get(this.getVerificationKey(params)) === true
  }

  /**
   * Returns the user's locked module IDs, using the cache when available.
   */
  async getLockedModuleIds(db: PostgresJsDatabase): Promise<string[]> {
    const cached = this.lockedModulesCache.get(this.CACHE_KEY)

    if (cached) {
      return cached
    }

    const [user] = await db
      .select({ lockedModules: users.lockedModules })
      .from(users)
      .limit(1)

    const lockedModules = user?.lockedModules ?? []

    this.lockedModulesCache.set(this.CACHE_KEY, lockedModules)

    return lockedModules
  }

  /**
   * Checks whether a specific module is currently locked.
   */
  async isModuleLocked(
    db: PostgresJsDatabase,
    moduleId: string
  ): Promise<boolean> {
    return (await this.getLockedModuleIds(db)).includes(moduleId)
  }

  /**
   * Persists a module's lock state and updates the cached locked module IDs.
   */
  async setModuleLocked(
    db: PostgresJsDatabase,
    moduleId: string,
    locked: boolean
  ): Promise<void> {
    const [user] = await db
      .select({ id: users.id, lockedModules: users.lockedModules })
      .from(users)
      .limit(1)

    if (!user) {
      return
    }

    const current = user.lockedModules ?? []
    const next = locked
      ? [...new Set([...current, moduleId])]
      : current.filter(id => id !== moduleId)

    await db
      .update(users)
      .set({ lockedModules: next, updated: new Date() })
      .where(eq(users.id, user.id))

    this.lockedModulesCache.set(this.CACHE_KEY, next)
  }
}

export const moduleLockService = new ModuleLockService()
