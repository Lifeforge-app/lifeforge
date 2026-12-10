import { log } from '@clack/prompts'
import chalk from 'chalk'
import { type StdioOptions, execFileSync } from 'child_process'

import { ROOT_DIR } from '@/utils/constants'

interface CommandExecutionOptions {
  stdio?: StdioOptions
  cwd?: string
  env?: NodeJS.ProcessEnv
  exitOnError?: boolean
  /**
   * Run the command through the system shell. Only needed for Windows `.cmd`
   * shims (such as `pnpm.cmd`), which cannot be executed directly.
   */
  shell?: boolean
}

/**
 * Executes a command synchronously without a shell, so every argument is passed
 * to the process verbatim and values containing spaces are safe.
 *
 * @param command - The executable to run, either as a string or a function that returns one
 * @param options - Execution options including stdio, cwd, env, exitOnError, and shell
 * @param args - Arguments passed to the executable
 * @returns The trimmed stdout output from the command
 * @throws Re-throws errors if `exitOnError` is false, otherwise exits the process
 */
export default function executeCommand(
  command: string | (() => string),
  options: CommandExecutionOptions = {},
  args: string[] = []
): string {
  let cmd: string

  try {
    cmd = typeof command === 'function' ? command() : command
  } catch {
    log.error(`Failed to generate command.`)
    process.exit(1)
  }

  const { exitOnError = true, shell, ...execOptions } = options

  // Windows cannot execute `.cmd` shims without a shell; pnpm is the only
  // binary we invoke that hits this case.
  const useShell = shell ?? (process.platform === 'win32' && cmd === 'pnpm')

  try {
    const output = execFileSync(cmd, args, {
      encoding: 'utf8',
      stdio: execOptions.stdio ?? 'pipe',
      cwd: execOptions.cwd,
      env: execOptions.env,
      shell: useShell
    })

    return typeof output === 'string' ? output.trim() : ''
  } catch (error) {
    if (!exitOnError) {
      throw error
    }

    log.error(
      `Command execution failed: ${chalk.blue([cmd, ...args].join(' '))}`
    )
    process.exit(1)
  }
}

/**
 * Runs `pnpm install` in the root directory to install dependencies.
 */
export function installDeps() {
  executeCommand('pnpm', { cwd: ROOT_DIR }, ['install', '--ignore-scripts'])
}
