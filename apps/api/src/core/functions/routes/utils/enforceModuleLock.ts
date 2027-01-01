import type { Request, Response } from 'express'

import { moduleLockService } from '@/lib/moduleManager/services/moduleLocks'

interface ModuleLockRouteContext {
  noAuth: boolean
  lockExempt: boolean
  callerModule?: { source: string; id: string }
}

/**
 * Enforces module-level locks before a controller callback runs.
 *
 * Public routes, lock-exempt routes, core routes, and unlocked module routes
 * are allowed through. For a locked app module, the request must carry a
 * verified unlock entry for the current login session, page session, and
 * module ID. Otherwise, a `423 Module is locked` response is sent.
 *
 * @param req - Incoming request with auth and page-session headers.
 * @param res - Response used to send the locked error response.
 * @param context - Route ownership and lock-exemption metadata.
 * @returns Whether the request may continue to the controller callback.
 */
export default async function enforceModuleLock(
  req: Request,
  res: Response,
  { noAuth, lockExempt, callerModule }: ModuleLockRouteContext
): Promise<boolean> {
  if (
    noAuth ||
    lockExempt ||
    callerModule?.source !== 'app' ||
    !req.auth ||
    !(await moduleLockService.isModuleLocked(req.db, callerModule.id))
  ) {
    return true
  }

  if (
    moduleLockService.isModuleVerified({
      sessionId: req.auth.sid,
      pageSessionId: moduleLockService.getPageSessionId(req),
      scope: 'module',
      moduleId: callerModule.id
    })
  ) {
    return true
  }

  res.status(423).json({
    state: 'error',
    message: 'Module is locked'
  })

  return false
}
