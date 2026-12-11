import type { Command } from 'commander'

import { buildModuleHandler } from './handlers/buildModuleHandler'
import { compareModuleHandler } from './handlers/compareModuleHandler'
import { installModuleHandler } from './handlers/installModuleHandler'
import { listModulesHandler } from './handlers/listModuleHandler'
import { publishModuleHandler } from './handlers/publishModuleHandler'
import { uninstallModuleHandler } from './handlers/uninstallModuleHandler'
import { upgradeModuleHandler } from './handlers/upgradeModuleHandler'
import { viewModuleHandler } from './handlers/viewModuleHandler'

export default function setup(program: Command): void {
  const command = program
    .command('modules')
    .description('Manage LifeForge modules')

  command
    .command('list')
    .alias('ls')
    .description('List all installed modules')
    .action(listModulesHandler)

  command
    .command('install')
    .alias('i')
    .alias('add')
    .description('Install modules from the LifeForge registry')
    .argument(
      '<modules...>',
      'Module ids to install, e.g., lifeforge--calendar'
    )
    .option('--dev', 'Keep source code and git repository for development')
    .action(installModuleHandler)

  command
    .command('uninstall')
    .alias('un')
    .alias('rm')
    .alias('remove')
    .description('Uninstall modules')
    .argument(
      '<modules...>',
      'Module ids to uninstall, e.g., lifeforge--calendar'
    )
    .option('-y, --yes', 'Skip the confirmation prompts')
    .option(
      '--purge',
      'Also drop the module database tables and enums (destructive)'
    )
    .action(uninstallModuleHandler)

  command
    .command('upgrade')
    .alias('up')
    .alias('u')
    .description('Upgrade modules to latest version from registry')
    .argument(
      '[module]',
      'Module id to upgrade (optional, checks all if omitted)'
    )
    .action(upgradeModuleHandler)

  command
    .command('build')
    .alias('b')
    .description('Build module client bundles for federation')
    .argument(
      '[module]',
      'Module id to build (optional, builds all if omitted)'
    )
    .action(async (moduleName?: string) => {
      const result = await buildModuleHandler(moduleName)

      if (result !== true) {
        process.exitCode = 1
      }
    })

  command
    .command('publish')
    .description('Publish a LifeForge module to the registry')
    .argument('<module>', 'Module id to publish from modules/')
    .option(
      '--official',
      'Publish as official module (requires maintainer access)'
    )
    .action(publishModuleHandler)

  command
    .command('compare')
    .description('Compare local module content with registry version')
    .argument(
      '[module]',
      'Module id to compare (optional, checks all if omitted)'
    )
    .action(compareModuleHandler)

  command
    .command('view')
    .alias('v')
    .alias('info')
    .description('View package info from the registry')
    .argument('<module>', 'Module id to view, e.g., lifeforge--calendar')
    .action(viewModuleHandler)
}
