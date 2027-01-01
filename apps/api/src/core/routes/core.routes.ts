import dayjs from 'dayjs'
import path from 'path'
import z from 'zod'

import { forgeRouter, writeContractFileToClient } from '@lifeforge/server-utils'

import forge from './forge'

const welcome = forge
  .query({
    description: 'Welcome to LifeForge API',
    noAuth: true,
    output: {
      OK: z.literal('Get ready to forge your life!')
    }
  })
  .callback(async ({ response }) =>
    response.ok('Get ready to forge your life!')
  )

const ping = forge
  .mutation({
    description: 'Ping the server',
    noAuth: true,
    input: {
      body: z.object({
        timestamp: z.number().min(0)
      })
    },
    output: {
      OK: z.string()
    }
  })
  .callback(async ({ body: { timestamp }, response }) =>
    response.ok(`Pong at ${dayjs(timestamp).format('YYYY-MM-DD HH:mm:ss')}`)
  )

const status = forge
  .query({
    description: 'Get server status',
    noAuth: true,
    rateLimit: false,
    input: {},
    output: {
      OK: z.object({
        environment: z.string()
      })
    }
  })
  .callback(async ({ response }) =>
    response.ok({
      environment: process.env.NODE_ENV || 'development'
    })
  )

const CORE_ROUTES = forgeRouter({
  '': welcome,
  locales: (await import('@/lib/locales')).default,
  user: (await import('@/lib/user')).default,
  fonts: (await import('@/lib/fonts')).default,
  apiKeys: (await import('@/lib/apiKeys')).default,
  auth: (await import('@/lib/auth')).default,
  pixabay: (await import('@/lib/pixabay')).default,
  locations: (await import('@/lib/locations')).default,
  moduleManager: (await import('@/lib/moduleManager')).default,
  ai: (await import('@/lib/ai')).default,
  files: (await import('@/lib/files')).default,
  ping,
  status
})

writeContractFileToClient(
  CORE_ROUTES,
  path.resolve(import.meta.dirname, '../../../../../packages/api/src'),
  '.'
)

export default CORE_ROUTES
