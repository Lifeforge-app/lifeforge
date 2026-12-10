import { getEnvVars } from '@/utils/helpers'

import { SERVICE_COMMANDS } from '../config/commands'

interface ConcurrentServiceConfig {
  name: string
  command: string
  cwd?: string
  color?: string
}

/**
 * Creates service configurations for concurrent execution. `concurrently`
 * spawns its commands through a shell, so the argument array is joined into a
 * command line here.
 */
export default async function getConcurrentServices(
  host?: boolean,
  port?: string
): Promise<ConcurrentServiceConfig[]> {
  const SERVICES_TO_START = Object.keys(SERVICE_COMMANDS)

  const concurrentServices: ConcurrentServiceConfig[] = []

  for (const service of SERVICES_TO_START) {
    const config = SERVICE_COMMANDS[service]

    if (!config) continue

    const command =
      config.command instanceof Function
        ? await config.command()
        : config.command

    const cwd = config.cwd instanceof Function ? config.cwd() : config.cwd

    if (config.requiresEnv) {
      getEnvVars(config.requiresEnv)
    }

    // Add --host and --port flags for client service if provided
    const args = [...command]

    if (service === 'client') {
      if (host) {
        args.push('--host')
      }

      if (port) {
        args.push('--port', port)
      }
    }

    concurrentServices.push({
      name: service,
      command: args.join(' '),
      cwd
    })
  }

  return concurrentServices
}
