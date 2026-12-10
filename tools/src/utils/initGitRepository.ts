import fs from 'fs'
import path from 'path'

import executeCommand from '@/utils/commands'
import { failSpinner, startSpinner, stopSpinner } from '@/utils/spinner'

/**
 * Initializes a git repository in the target directory and sets up the remote.
 *
 * Reads the repository URL from package.json and initializes git with:
 * - Creates a new git repository
 * - Adds the remote origin
 * - Fetches from origin and checks out main branch
 * - Creates an initial commit
 *
 * @param targetDir - The directory to initialize the git repository in
 */
export default function initGitRepository(targetDir: string): void {
  const pkgPath = path.join(targetDir, 'package.json')

  if (!fs.existsSync(pkgPath)) {
    return
  }

  const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'))

  const repoUrl = pkg.repository?.url

  if (!repoUrl) {
    return
  }

  startSpinner('Initializing git repository...')

  try {
    executeCommand('git', { cwd: targetDir, exitOnError: false }, ['init'])
    executeCommand('git', { cwd: targetDir, exitOnError: false }, [
      'remote',
      'add',
      'origin',
      repoUrl
    ])
    executeCommand('git', { cwd: targetDir, exitOnError: false }, [
      'fetch',
      'origin'
    ])
    executeCommand('git', { cwd: targetDir, exitOnError: false }, [
      'checkout',
      '-b',
      'main'
    ])
    executeCommand('git', { cwd: targetDir, exitOnError: false }, [
      'reset',
      'origin/main'
    ])
    executeCommand('git', { cwd: targetDir, exitOnError: false }, ['add', '.'])
    executeCommand('git', { cwd: targetDir, exitOnError: false }, [
      'commit',
      '--allow-empty',
      '-m',
      'feat: update to latest version from forgistry'
    ])

    stopSpinner('Initialized git repository')
  } catch {
    failSpinner('Failed to initialize git repository.')
  }
}
