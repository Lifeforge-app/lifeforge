import { forgeRouter } from '@lifeforge/server-utils'

import { moduleLockService } from '../../moduleManager/services/moduleLocks'
import forge from '../forge'
import { stepUpRateLimiter } from '../services/stepUpRateLimiter'
import { stepUpBodySchema } from '../schemas/stepUp'
import { stepUpVerifier } from '../services/stepUpVerifier'

export const verify = forge
  .mutation({
    description: 'Verify identity for a module lock or lock settings',
    input: {
      body: stepUpBodySchema
    },
    output: {
      NO_CONTENT: true
    },
    rateLimit: false
  })
  .callback(async ({ db, body, req, core, response }) => {
    const pageSessionId = moduleLockService.getPageSessionId(req)

    if (!pageSessionId) {
      return response.badRequest('Missing page session')
    }

    const attemptKey = stepUpRateLimiter.getAttemptKey(
      body.purpose,
      body.moduleId
    )

    if (!stepUpRateLimiter.check(attemptKey)) {
      return response.tooManyRequests()
    }

    if (!(await stepUpVerifier.isValidScope(db, body.purpose, body.moduleId))) {
      return response.badRequest('Module is not locked or does not exist')
    }

    const moduleId = body.purpose === 'config' ? undefined : body.moduleId

    const verified = await stepUpVerifier.verify(
      {
        db,
        core,
        sessionId: req.auth!.sid
      },
      { ...body, moduleId }
    )

    if (!verified) {
      stepUpRateLimiter.recordFailed(attemptKey)

      return response.unauthorized()
    }

    stepUpRateLimiter.clear(attemptKey)

    moduleLockService.markModuleVerified({
      sessionId: req.auth!.sid,
      pageSessionId,
      scope: body.purpose,
      moduleId
    })

    return response.noContent()
  })

export default forgeRouter({ verify })
