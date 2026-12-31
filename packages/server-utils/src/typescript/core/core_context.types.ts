import type { Request } from 'express'
import type OpenAI from 'openai'
import { Server } from 'socket.io'
import z from 'zod'

import type { FileStorage } from '@lifeforge/file-storage'
import type { Logger } from '@lifeforge/log'

import { ITempFileManagerConstructor } from './tempfile_manager.types'

export type FetchAIFunc = <
  T extends z.ZodTypeAny | undefined = undefined
>(params: {
  provider: string
  model: string
  messages: OpenAI.ChatCompletionMessageParam[]
  structure?: T
}) => Promise<(T extends z.ZodTypeAny ? z.infer<T> : string) | null>

export type SearchLocationsFunc = (
  key: string,
  q: string
) => Promise<
  {
    name: string
    formattedAddress: string
    location: { latitude: number; longitude: number }
  }[]
>

type GetAPIKeyFunc = (id: string) => Promise<string>

type CheckModulesAvailabilityFunc = (moduleIds: string) => Promise<boolean>

export type ConvertPDFToImageFunc = (path: string) => Promise<File | undefined>

export interface PasskeyCredentialInfo {
  credentialId: string
  name: string
  transports: string[]
}

export interface PasskeyAssertionOptions {
  flowId: string
  options: Record<string, unknown>
}

export interface PasskeyAssertionResult {
  credentialId: string
  userVerified: boolean
}

export type ListPasskeyCredentialsFunc = () => Promise<PasskeyCredentialInfo[]>

export type CreatePasskeyAssertionOptionsFunc = (
  req: Request,
  credentialIds?: string[]
) => Promise<PasskeyAssertionOptions>

export type VerifyPasskeyAssertionFunc = (
  flowId: string,
  response: unknown
) => Promise<PasskeyAssertionResult | null>

export type TaskPoolTask = {
  module: string
  description: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  data?: unknown
  error?: string
  createdAt: Date
  updatedAt: Date
  progress?: number | string | Record<string, number | string>
}

export type GlobalTaskPool = Record<string, TaskPoolTask>

export type AddToTaskPoolFunc = (
  io: Server,
  taskData: Pick<
    TaskPoolTask,
    'module' | 'description' | 'status' | 'data' | 'progress'
  >
) => string

export type UpdateTaskInPoolFunc = (
  io: Server,
  taskId: string,
  updates: Partial<TaskPoolTask>
) => void

export type DecryptFunc = (encrypted: string, key: string) => string

export type EncryptFunc = (data: string, key: string) => string

export interface MailAttachment {
  filename: string
  content: string | Uint8Array
  contentType?: string
  cid?: string
  contentDisposition?: 'attachment' | 'inline'
}

export interface MailAction {
  label: string
  url: string
}

export interface SendMailOptions {
  to: string | string[]
  cc?: string | string[]
  bcc?: string | string[]
  replyTo?: string | string[]
  subject: string
  title?: string
  previewText?: string
  content: string
  text?: string
  action?: MailAction
  attachments?: MailAttachment[]
}

export type SendMailFunc = (options: SendMailOptions) => Promise<void>

export interface CoreContext {
  logging: Logger
  storage: FileStorage
  api: {
    fetchAI: FetchAIFunc
    searchLocations: SearchLocationsFunc
    getAPIKey: GetAPIKeyFunc
  }
  tempFile: ITempFileManagerConstructor
  validation: {
    checkModulesAvailability: CheckModulesAvailabilityFunc
  }
  media: {
    convertPDFToImage: ConvertPDFToImageFunc
  }
  passkey: {
    listCredentials: ListPasskeyCredentialsFunc
    createAssertionOptions: CreatePasskeyAssertionOptionsFunc
    verifyAssertion: VerifyPasskeyAssertionFunc
  }
  tasks: {
    global: GlobalTaskPool
    add: AddToTaskPoolFunc
    update: UpdateTaskInPoolFunc
  }
  crypto: {
    decrypt: DecryptFunc
    encrypt: EncryptFunc
  }
  mail: {
    send: SendMailFunc
  }
}
