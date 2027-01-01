export { default as ClientError } from './response/ClientError'

export { getStatusMessage } from './response/status'

export type { BaseResponse } from './response/types'

export { existsIn } from './database/existsIn'

export { checkRecordExistence } from './database/checkRecordExistence'

export {
  getPostgresError,
  type PostgresError,
  mapDatabaseError
} from './database/mapDatabaseError'

export {
  default as forgeRouter,
  type RouterInput,
  type ForgeRouter
} from './routes/forgeRouter'

export {
  default as createForgeContractBuilder,
  default as createForge
} from './routes/forgeContract'

export type {
  ForgeContract,
  ForgeContext
} from './typescript/core/forge_contract.types'

export type {
  MediaConfig,
  ConvertMedia
} from './typescript/standalone/media.types'

export type {
  CoreContext,
  AddToTaskPoolFunc,
  UpdateTaskInPoolFunc,
  GlobalTaskPool,
  ConvertPDFToImageFunc,
  CreatePasskeyAssertionOptionsFunc,
  DecryptFunc,
  EncryptFunc,
  FetchAIFunc,
  ListPasskeyCredentialsFunc,
  PasskeyAssertionOptions,
  PasskeyAssertionResult,
  PasskeyCredentialInfo,
  VerifyPasskeyAssertionFunc,
  SearchLocationsFunc,
  SendMailFunc,
  SendMailOptions,
  MailAttachment,
  MailAction
} from './typescript/core/core_context.types'

export type { ITempFileManager } from './typescript/core/tempfile_manager.types'

export { LocationSchema } from './typescript/standalone/location.types'

export {
  serializeEndpointValue,
  writeContractFileToClient
} from './utils/writeContractFile'

export { default as traceRouteStack } from './routes/traceRouteStack'

export {
  SHARED_SOCKET_NAMESPACE,
  emitSharedSocketEvent,
  initializeSharedSocket,
  registerSharedSocketChannel,
  createSharedSocketContext,
  type SharedSocketAuthenticator,
  type SharedSocketContext
} from './sharedSocket'
