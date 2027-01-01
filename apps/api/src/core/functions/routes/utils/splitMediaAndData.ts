import chalk from 'chalk'

import type { StagedFile } from '@lifeforge/file-storage'
import { ClientError, type MediaConfig } from '@lifeforge/server-utils'

import { CORE_LOGGER } from '@/core/functions/logging'

type MediaResponse = Record<
  string,
  StagedFile | StagedFile[] | string | undefined
>

export const splitMediaAndData = (
  _media: MediaConfig | null,
  data: Record<string, unknown>,
  requestFiles: Record<string, StagedFile[]>
): {
  data: Record<string, unknown>
  media: MediaResponse
} => {
  const media: MediaResponse = {}

  const result: Record<string, unknown> = {}

  for (const key in requestFiles) {
    const config = _media?.[key]

    if (!config) continue

    const files = requestFiles[key]

    if (!files || files.length === 0) {
      media[key] = undefined
    } else if (config.multiple) {
      media[key] = files
    } else {
      media[key] = files[0]
    }
  }

  for (const key in data) {
    if (key in (_media || {})) {
      const value = data[key]

      if (value !== undefined && value !== 'keep' && value !== 'removed') {
        throw new ClientError(`Invalid value for media field "${key}"`, 400)
      }

      media[key] = value
    } else {
      result[key] = data[key]
    }
  }

  if (_media) {
    for (const key in _media) {
      const config = _media[key]

      if (config && !media[key]) {
        media[key] = config.multiple ? [] : undefined
      }
    }
  }

  if (Object.keys(media).length !== 0) {
    CORE_LOGGER.debug(
      'Received media: ' + chalk.blue(Object.keys(media).join(', '))
    )
  }

  return { data: result, media }
}
