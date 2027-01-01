import { LOG_LEVELS, type LogLevel, createLogger } from '@lifeforge/log'

export const CORE_LOGGER = createLogger({ name: 'Server Core' })

export function createServiceLogger(serviceName: string) {
  return CORE_LOGGER.child({ service: serviceName })
}

export { LOG_LEVELS, type LogLevel }
