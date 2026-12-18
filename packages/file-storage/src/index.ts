export { FileStorage } from './core/fileStorage'

export { createProvider } from './core/createProvider'

export { generateThumbKey } from './core/utils'

export { fileReferenceSchema } from './core/contract/fileReference'

export type {
  StorageProgressCallback,
  StorageProvider,
  StorageSaveProgress
} from './core/providers/types'

export type { StagedFile } from './core/types'
