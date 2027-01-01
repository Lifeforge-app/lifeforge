import { verify as argonVerify } from 'argon2'
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'

import type { CoreContext } from '@lifeforge/server-utils'
import { moduleRegistry } from '@lifeforge/module-runtime/registry'

import { moduleLockService } from '../../moduleManager/services/moduleLocks'
import { users } from '../../user/schema.drizzle'
import type { StepUpBody, StepUpScope } from '../schemas/stepUp'
import { twoFAService } from './2fa'

export interface StepUpContext {
  db: PostgresJsDatabase
  core: CoreContext
  sessionId: string
}

/**
 * Verifies step-up authentication requests and validates their target scope.
 */
export class StepUpVerifier {
  /**
   * Verifies a step-up request against its declared verification method.
   */
  async verify(ctx: StepUpContext, body: StepUpBody): Promise<boolean> {
    switch (body.method) {
      case 'password': {
        const [user] = await ctx.db
          .select({ passwordHash: users.auth_password_hash })
          .from(users)
          .limit(1)

        return user ? argonVerify(user.passwordHash, body.password) : false
      }
      case 'totp':
        return Boolean(await twoFAService.verifyTOTPForUser(ctx.db, body.otp))
      case 'passkey':
        return Boolean(
          await ctx.core.passkey.verifyAssertion(body.flowId, body.response)
        )
    }
  }

  /**
   * Checks that the target scope is valid: config scopes are always valid,
   * while module scopes must reference an available and locked module.
   */
  async isValidScope(
    db: PostgresJsDatabase,
    purpose: StepUpScope,
    moduleId?: string
  ): Promise<boolean> {
    if (purpose === 'config') {
      return true
    }

    return Boolean(
      moduleId &&
        moduleRegistry.isAvailable(moduleId) &&
        (await moduleLockService.isModuleLocked(db, moduleId))
    )
  }
}

export const stepUpVerifier = new StepUpVerifier()
