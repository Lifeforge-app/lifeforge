import { createSelectSchema } from 'drizzle-orm/zod'
import z from 'zod'

import { fileReferenceSchema } from '@lifeforge/file-storage'

import { authPasskeys } from '../../auth/schema.drizzle'
import forge from '../forge'
import { users } from '../schema.drizzle'

const userSelectSchema = createSelectSchema(users)

const sanitizedUserSchema = userSelectSchema
  .omit({
    APIKeysMasterPasswordHash: true,
    twoFASecret: true,
    auth_password_hash: true,
    passwordResetTokenHash: true,
    passwordResetExpiresAt: true,
    smtpHost: true,
    smtpPort: true,
    smtpSecure: true,
    smtpUsername: true,
    smtpPassword: true,
    smtpFromName: true,
    smtpFromEmail: true,
    avatar: true,
    bgImage: true,
    created: true,
    updated: true
  })
  .extend({
    avatar: fileReferenceSchema.nullable(),
    bgImage: fileReferenceSchema.nullable(),
    lockedModules: z.array(z.string())
  })

export const me = forge
  .query({
    description: 'Get current user data',
    input: {},
    output: {
      OK: z.object({
        userData: z.object({
          identity: sanitizedUserSchema.pick({
            id: true,
            email: true,
            emailVisibility: true,
            verified: true,
            username: true,
            name: true,
            avatar: true,
            dateOfBirth: true
          }),
          appearance: sanitizedUserSchema.pick({
            theme: true,
            color: true,
            bgTemp: true,
            bgImage: true,
            fontFamily: true,
            fontScale: true,
            borderRadiusMultiplier: true,
            bordered: true,
            applyThemeToLogin: true,
            backdropFilters: true
          }),
          preferences: sanitizedUserSchema.pick({
            language: true,
            dashboardLayout: true,
            lockedModules: true
          }),
          security: z.object({
            hasAPIKeysMasterPassword: z.boolean(),
            twoFAEnabled: z.boolean(),
            hasPasskeys: z.boolean()
          })
        })
      })
    }
  })
  .callback(async ({ db, core, response }) => {
    const user = await db.query.users.findFirst()

    if (!user) {
      return response.unauthorized()
    }

    const [passkey] = await db
      .select({ id: authPasskeys.id })
      .from(authPasskeys)
      .limit(1)

    const sanitized = {
      identity: {
        id: user.id,
        email: user.email,
        emailVisibility: user.emailVisibility,
        verified: user.verified,
        username: user.username,
        name: user.name || '',
        avatar: user.avatar
          ? await core.storage.getReference(user.avatar)
          : null,
        dateOfBirth: user.dateOfBirth || ''
      },
      appearance: {
        theme: user.theme || 'system',
        color: user.color || '',
        bgTemp: user.bgTemp || '',
        bgImage: user.bgImage
          ? await core.storage.getReference(user.bgImage)
          : null,
        fontFamily: user.fontFamily || '',
        fontScale: user.fontScale || 1,
        borderRadiusMultiplier: user.borderRadiusMultiplier ?? 1,
        bordered: user.bordered || false,
        applyThemeToLogin: user.applyThemeToLogin,
        backdropFilters: user.backdropFilters ?? null
      },
      preferences: {
        language: user.language || 'en',
        dashboardLayout: user.dashboardLayout ?? null,
        lockedModules: user.lockedModules ?? []
      },
      security: {
        hasAPIKeysMasterPassword: Boolean(user.APIKeysMasterPasswordHash),
        twoFAEnabled: Boolean(user.twoFASecret),
        hasPasskeys: Boolean(passkey)
      }
    }

    return response.ok({ userData: sanitized })
  })
