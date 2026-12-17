import { type AnyRelations } from 'drizzle-orm'
import { type PostgresJsDatabase } from 'drizzle-orm/postgres-js'
import type { Request, RequestHandler, Response } from 'express'
import type { Server } from 'socket.io'
import type { z } from 'zod'

import type { ExistingRecords, ExistingStore } from '../../database/existing'
import type { SelectableTables } from '../../database/existsIn'
import { OutputDefinition, OutputHelpers } from '../../response'
import type { SharedSocketContext } from '../../sharedSocket'
import { ConvertMedia, MediaConfig } from '../standalone/media.types'
import { CoreContext } from './core_context.types'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ForgeExpressContext<TSchema extends AnyRelations = any> {
  req: Request
  res: Response
  io: Server
  db: PostgresJsDatabase<TSchema>
  body: unknown
  query: unknown
  media: unknown
  core: CoreContext
  existing: ExistingStore
}

export interface ForgeContract {
  readonly __isForgeContract: true
  readonly modulePathAlias?: string
  getValue(): {
    method: 'get' | 'post'
    middlewares: RequestHandler[]
    schema: {
      query: z.ZodTypeAny | undefined
      body: z.ZodTypeAny | undefined
    }
    output: OutputDefinition | 'custom'
    noDefaultResponse: boolean
    description: string
    isDownloadable: boolean
    media: MediaConfig | null
    noAuth: boolean
    encrypted: boolean
    rateLimit: boolean
    callback: (
      context: ForgeExpressContext
    ) => Promise<{ $status: number; payload?: unknown }>
    callerModule?: { source: string; id: string }
  }
}

export type ForgeContext<
  TQuery extends z.ZodTypeAny | undefined,
  TBody extends z.ZodTypeAny | undefined,
  TOutput extends OutputDefinition | 'custom',
  TMedia extends MediaConfig | null,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  TSchema extends AnyRelations = any
> = {
  response: OutputHelpers<TOutput>
  body: TBody extends z.ZodTypeAny ? z.infer<TBody> : undefined
  query: TQuery extends z.ZodTypeAny ? z.infer<TQuery> : undefined
  media: ConvertMedia<TMedia>
  existing: ExistingRecords<
    | SelectableTables<TQuery extends z.ZodTypeAny ? TQuery : never>
    | SelectableTables<TBody extends z.ZodTypeAny ? TBody : never>
  >
  req: Request
  res: Response
  socket: {
    internal: Server
    shared: SharedSocketContext
  }
  db: PostgresJsDatabase<TSchema>
  core: CoreContext
}
