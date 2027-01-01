import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import nodemailer from 'nodemailer'

import { ClientError, type SendMailFunc } from '@lifeforge/server-utils'

import { decrypt } from '@/core/functions/auth/encryption'
import { USERS } from '@/lib/user/schema.drizzle'

import {
  LIFEFORGE_LOGO_BASE64,
  LIFEFORGE_LOGO_CID,
  renderEmailTemplate
} from './template'

export function createSendMail(db: PostgresJsDatabase): SendMailFunc {
  return async options => {
    const [user] = await db.select().from(USERS).limit(1)

    if (!user || !user.smtpHost || !user.smtpFromEmail) {
      throw new ClientError('SMTP configuration is incomplete')
    }

    const smtpPassword = user.smtpPassword
      ? decrypt(user.smtpPassword, process.env.MASTER_KEY!)
      : ''

    const transporter = nodemailer.createTransport({
      host: user.smtpHost,
      port: user.smtpPort ?? 587,
      secure: user.smtpSecure,
      ...(user.smtpUsername
        ? {
            auth: {
              user: user.smtpUsername,
              pass: smtpPassword
            }
          }
        : {})
    })

    const email = renderEmailTemplate({
      title: options.title ?? options.subject,
      previewText: options.previewText,
      content: options.content,
      text: options.text,
      action: options.action
    })

    const attachments = [
      {
        filename: 'lifeforge-logo.png',
        content: Buffer.from(LIFEFORGE_LOGO_BASE64, 'base64'),
        contentType: 'image/png',
        cid: LIFEFORGE_LOGO_CID,
        contentDisposition: 'inline' as const
      },
      ...(options.attachments?.map(attachment => ({
        filename: attachment.filename,
        content:
          typeof attachment.content === 'string'
            ? attachment.content
            : Buffer.from(attachment.content),
        contentType: attachment.contentType,
        cid: attachment.cid,
        contentDisposition: attachment.contentDisposition
      })) ?? [])
    ]

    try {
      await transporter.sendMail({
        from: user.smtpFromName
          ? `${user.smtpFromName} <${user.smtpFromEmail}>`
          : user.smtpFromEmail,
        to: options.to,
        cc: options.cc,
        bcc: options.bcc,
        replyTo: options.replyTo,
        subject: options.subject,
        text: email.text,
        html: email.html,
        attachments
      })
    } catch (error) {
      throw new ClientError(
        error instanceof Error ? error.message : 'Failed to send email'
      )
    } finally {
      transporter.close()
    }
  }
}
