import jwt from 'jsonwebtoken'
import { Server } from 'socket.io'

import { initializeSharedSocket } from '@lifeforge/server-utils'

import { GLOBAL_TASK_POOL } from '@/core/functions/socketio/taskPool'

const JWT_SECRET = process.env.JWT_SIGNING_KEY!

export function setupSocket(io: Server) {
  initializeSharedSocket(io)

  // Main namespace - authenticated connections only
  io.use(async (socket, next) => {
    const bearerToken = socket.handshake.auth.token as string

    if (!bearerToken) {
      next(new Error('Authorization token is required'))

      return
    }

    try {
      jwt.verify(bearerToken, JWT_SECRET, { algorithms: ['HS512'] })
      next()
    } catch {
      next(new Error('Invalid authorization credentials'))
    }
  })

  io.on('connection', socket => {
    for (const task in GLOBAL_TASK_POOL) {
      const taskData = GLOBAL_TASK_POOL[task]

      socket.emit('taskPoolUpdate', {
        taskId: task,
        ...taskData
      })
    }
  })
}
