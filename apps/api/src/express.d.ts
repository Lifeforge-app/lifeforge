import { type PostgresJsDatabase } from 'drizzle-orm/postgres-js'

import type { ConvertMedia, MediaConfig } from '@lifeforge/server-utils'

import type { ITaskPoolTask } from '@/core/functions/socketio/taskPool'

declare global {
  namespace Express {
    interface Request {
      io: SocketIO.Server
      db: PostgresJsDatabase
      taskPool: Record<string, ITaskPoolTask>
      media?: ConvertMedia<MediaConfig>
    }
  }
}
