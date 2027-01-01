/**
 * CoreContext - Runtime utilities injected into forge callbacks
 *
 * This module provides the implementation of core utilities that modules
 * access via the `core` parameter in their callbacks.
 */
import type { PostgresJsDatabase } from 'drizzle-orm/postgres-js'

import { FileStorage } from '@lifeforge/file-storage'
import { createFileMetadataStore } from '@lifeforge/file-storage/server'
import { type Logger, createLogger } from '@lifeforge/log'
import { moduleRegistry } from '@lifeforge/module-runtime/registry'
import { CoreContext } from '@lifeforge/server-utils'

import { decrypt, encrypt } from '@/core/functions/auth/encryption'
import { createCache } from '@/core/functions/cache'
import getAPIKeyFactory from '@/core/functions/database/getAPIKey'
import createFetchAI from '@/core/functions/external/ai'
import searchLocations from '@/core/functions/external/location'
import { createSendMail } from '@/core/functions/mail'
import convertPDFToImage from '@/core/functions/media/convertPDFToImage'
import {
  GLOBAL_TASK_POOL,
  addToTaskPool,
  updateTaskInPool
} from '@/core/functions/socketio/taskPool'
import TempFileManager from '@/core/functions/utils/tempFileManager'
import { PasskeyAssertionService } from '@/lib/auth/utils/passkeyAssertions'

import { STORAGE_PROVIDER } from '../../../storage'

async function checkModulesAvailability(moduleId: string): Promise<boolean> {
  return moduleRegistry.isAvailable(moduleId)
}

const LOGGER_CACHE = createCache<Logger>('loggers')

function getOrCreateLogger(moduleId: string): Logger {
  if (!LOGGER_CACHE.has(moduleId)) {
    LOGGER_CACHE.set(moduleId, createLogger({ name: moduleId }))
  }

  return LOGGER_CACHE.get(moduleId)!
}

/**
 * Creates a CoreContext instance for a specific request.
 * Automatically detects the calling module using stack trace analysis.
 */
export function createCoreContext({
  module,
  db
}: {
  module?: { source: 'app' | 'core'; id: string }
  db: PostgresJsDatabase
}): CoreContext {
  const logging = getOrCreateLogger(
    module ? `${module.source}:${module.id}` : 'unknown-module'
  )

  return {
    logging,
    storage: new FileStorage(
      STORAGE_PROVIDER,
      createFileMetadataStore(db),
      module?.id || 'unknown',
      logging
    ),
    api: {
      fetchAI: createFetchAI(module),
      searchLocations,
      getAPIKey: getAPIKeyFactory(module)
    },
    tempFile: TempFileManager,
    validation: {
      checkModulesAvailability
    },
    media: {
      convertPDFToImage
    },
    passkey: new PasskeyAssertionService(db),
    tasks: {
      global: GLOBAL_TASK_POOL,
      add: addToTaskPool,
      update: updateTaskInPool
    },
    crypto: {
      decrypt,
      encrypt
    },
    mail: {
      send: createSendMail(db)
    }
  }
}
