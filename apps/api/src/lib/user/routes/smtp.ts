import { encrypt } from '@functions/auth/encryption'
import { escapeHtml } from '@functions/mail/template'
import { eq } from 'drizzle-orm'
import z from 'zod'

import { CORS_ALLOWED_ORIGINS } from '../../../core/routes/constants/corsAllowedOrigins'
import forge from '../forge'
import { users } from '../schema.drizzle'

export const getSmtp = forge
  .query({
    description: 'Get SMTP configuration',
    input: {},
    output: {
      OK: z.object({
        host: z.string(),
        port: z.number(),
        secure: z.boolean(),
        username: z.string(),
        passwordConfigured: z.boolean(),
        fromName: z.string(),
        fromEmail: z.string()
      })
    }
  })
  .callback(async ({ db, response }) => {
    const user = await db.query.users.findFirst()

    if (!user) {
      return response.unauthorized()
    }

    return response.ok({
      host: user.smtpHost ?? '',
      port: user.smtpPort ?? 587,
      secure: user.smtpSecure,
      username: user.smtpUsername ?? '',
      passwordConfigured: Boolean(user.smtpPassword),
      fromName: user.smtpFromName ?? '',
      fromEmail: user.smtpFromEmail ?? ''
    })
  })

export const updateSmtp = forge
  .mutation({
    description: 'Update SMTP configuration',
    input: {
      body: z.object({
        data: z.object({
          host: z.string().trim().min(1).max(255),
          port: z.number().int().min(1).max(65535),
          secure: z.boolean(),
          username: z.string().trim().max(255),
          password: z.string().max(255).optional(),
          fromName: z.string().trim().max(255),
          fromEmail: z.string().trim().email().max(255)
        })
      })
    },
    output: {
      NO_CONTENT: true
    }
  })
  .callback(async ({ body: { data }, db, response }) => {
    const user = await db.query.users.findFirst()

    if (!user) {
      return response.unauthorized()
    }

    const updateData: {
      smtpHost: string
      smtpPort: number
      smtpSecure: boolean
      smtpUsername: string
      smtpPassword?: string
      smtpFromName: string
      smtpFromEmail: string
      updated: Date
    } = {
      smtpHost: data.host,
      smtpPort: data.port,
      smtpSecure: data.secure,
      smtpUsername: data.username,
      smtpFromName: data.fromName,
      smtpFromEmail: data.fromEmail,
      updated: new Date()
    }

    if (data.password) {
      updateData.smtpPassword = encrypt(data.password, process.env.MASTER_KEY!)
    }

    await db.update(users).set(updateData).where(eq(users.id, user.id))

    return response.noContent()
  })

export const testSmtp = forge
  .mutation({
    description: 'Send a test email using the saved SMTP configuration',
    input: {
      body: z.object({
        recipient: z.string().trim().email()
      })
    },
    output: {
      NO_CONTENT: true
    }
  })
  .callback(async ({ body: { recipient }, db, core, req, response }) => {
    const user = await db.query.users.findFirst()

    if (!user) {
      return response.unauthorized()
    }

    const origin = req.headers.origin
    const appUrl =
      typeof origin === 'string' && /^https?:\/\//i.test(origin)
        ? origin
        : CORS_ALLOWED_ORIGINS[0]

    const displayName = (user.name || user.username).trim()
    const greeting = displayName
      ? `Hi ${escapeHtml(displayName)},`
      : 'Hi there,'

    try {
      await core.mail.send({
        to: recipient,
        subject: 'SMTP test email from LifeForge',
        title: 'Your mail server is ready.',
        previewText: 'Your LifeForge mail server is ready to send emails.',
        content: `<strong style="color:#f4f4f5;">${greeting}</strong><br>This test email was delivered through your LifeForge SMTP configuration. Outgoing mail is working and ready to use.`,
        text: `${displayName ? `Hi ${displayName},` : 'Hi there,'}\n\nThis test email was delivered through your LifeForge SMTP configuration. Outgoing mail is working and ready to use.`,
        action: appUrl
          ? {
              label: 'Open LifeForge',
              url: appUrl
            }
          : undefined
      })
    } catch (error) {
      return response.badRequest(
        error instanceof Error ? error.message : 'Failed to send test email'
      )
    }

    return response.noContent()
  })
