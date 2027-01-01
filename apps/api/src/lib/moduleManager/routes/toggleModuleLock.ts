import { moduleRegistry } from '@lifeforge/module-runtime/registry'
import z from 'zod'

import forge from '../forge'
import { moduleLockService } from '../services/moduleLocks'

export const toggleModuleLock = forge
  .mutation({
    description: 'Enable or disable the verification lock for a module',
    input: {
      body: z.object({
        moduleId: z.string().min(1),
        locked: z.boolean()
      })
    },
    output: {
      NO_CONTENT: true
    }
  })
  .callback(async ({ db, body: { moduleId, locked }, req, response }) => {
    if (!moduleRegistry.isAvailable(moduleId)) {
      return response.notFound()
    }

    if (
      !moduleLockService.isModuleVerified({
        sessionId: req.auth!.sid,
        pageSessionId: moduleLockService.getPageSessionId(req),
        scope: 'config'
      })
    ) {
      return response.forbidden()
    }

    await moduleLockService.setModuleLocked(db, moduleId, locked)

    return response.noContent()
  })
