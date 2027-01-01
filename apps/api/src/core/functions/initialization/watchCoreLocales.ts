import { watch } from 'chokidar'

import { createServiceLogger } from '@/core/functions/logging'

import { LANGUAGE_PACK_PATH, LocaleService } from './localeService'

const DEBOUNCE_MS = 500

const LOCALE_WATCHER_LOGGER = createServiceLogger('Core Locales Watcher')

/**
 * Watches core language packs and reloads them on change, so the locale
 * registry stays in sync when a locale pack is installed, upgraded, or removed.
 * `onReload` is invoked after the locales have been reloaded so the caller can
 * refresh state that depends on them.
 */
export function watchCoreLocales(onReload: () => void | Promise<void>): void {
  let timer: NodeJS.Timeout | null = null

  const scheduleReload = (): void => {
    if (timer) {
      clearTimeout(timer)
    }

    timer = setTimeout(() => {
      timer = null

      LocaleService.validateAndLoad()

      Promise.resolve(onReload()).catch(error => {
        LOCALE_WATCHER_LOGGER.error(`Failed to reload server: ${error}`)
      })
    }, DEBOUNCE_MS)
  }

  const watcher = watch(LANGUAGE_PACK_PATH, {
    ignoreInitial: true,
    ignored: [/[\\/]\.git[\\/]/],
    awaitWriteFinish: {
      stabilityThreshold: 300,
      pollInterval: 100
    }
  })

  watcher.on('addDir', scheduleReload)
  watcher.on('unlinkDir', scheduleReload)
  watcher.on('add', scheduleReload)
  watcher.on('unlink', scheduleReload)
  watcher.on('change', scheduleReload)

  // Prevent watcher errors (e.g. transient EMFILE) from crashing the server.
  watcher.on('error', error => {
    LOCALE_WATCHER_LOGGER.error(`Core locales watcher error: ${error}`)
  })

  LOCALE_WATCHER_LOGGER.info('Watching core locales directory for changes')
}
