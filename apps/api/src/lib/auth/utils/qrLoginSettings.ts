import { eq } from 'drizzle-orm'

import { db } from '../../../core/drizzle'
import { users } from '../../user/schema.drizzle'

/**
 * Scan-to-login is enabled unless the user has explicitly turned it off.
 * With a single user per instance, the setting lives on that user's row.
 */
export async function isQrLoginEnabled(): Promise<boolean> {
  const user = await db.query.users.findFirst()

  return user?.qrLoginEnabled ?? true
}

export async function setQrLoginEnabled(enabled: boolean): Promise<void> {
  const user = await db.query.users.findFirst()

  if (!user) return

  await db
    .update(users)
    .set({ qrLoginEnabled: enabled, updated: new Date() })
    .where(eq(users.id, user.id))
}
