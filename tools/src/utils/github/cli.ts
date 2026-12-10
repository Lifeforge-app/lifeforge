import executeCommand from '@/utils/commands'

/** Runs a command synchronously and returns trimmed stdout. */
export function run(
  command: string,
  args: string[] = [],
  cwd?: string
): string {
  return executeCommand(command, { cwd }, args)
}

/** Calls the GitHub API via the `gh` CLI and parses the JSON response. */
export function ghApi<T = unknown>(endpoint: string): T {
  return JSON.parse(run('gh', ['api', endpoint])) as T
}
