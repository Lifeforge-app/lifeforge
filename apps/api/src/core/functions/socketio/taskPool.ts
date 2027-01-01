import { v4 } from 'uuid'

import {
  AddToTaskPoolFunc,
  GlobalTaskPool,
  UpdateTaskInPoolFunc
} from '@lifeforge/server-utils'

export const GLOBAL_TASK_POOL: GlobalTaskPool = {}

export const addToTaskPool: AddToTaskPoolFunc = (io, taskData) => {
  const taskId = v4()

  GLOBAL_TASK_POOL[taskId] = {
    module: taskData.module,
    description: taskData.description,
    status: taskData.status,
    data: taskData.data,
    createdAt: new Date(),
    updatedAt: new Date(),
    progress: taskData.progress
  }

  io.emit('taskPoolUpdate', {
    taskId,
    ...GLOBAL_TASK_POOL[taskId]
  })

  return taskId
}

export const updateTaskInPool: UpdateTaskInPoolFunc = (io, taskId, updates) => {
  if (GLOBAL_TASK_POOL[taskId]) {
    GLOBAL_TASK_POOL[taskId] = {
      ...GLOBAL_TASK_POOL[taskId],
      ...updates,
      updatedAt: new Date()
    }
  }

  io.emit('taskPoolUpdate', {
    taskId,
    ...GLOBAL_TASK_POOL[taskId]
  })

  if (updates.status === 'failed') {
    console.error(updates.error)
  }

  if (updates.status === 'completed' || updates.status === 'failed') {
    delete GLOBAL_TASK_POOL[taskId]
  }
}
