import fs from 'fs'
import path from 'path'
import z from 'zod'

import { moduleRegistry } from '@lifeforge/module-runtime/registry'
import {
  createForgeContractBuilder,
  forgeRouter
} from '@lifeforge/server-utils'

import { ROOT_DIR } from '@/core/constants'
import type { CoreRelations } from '@/core/drizzle'
import {
  ALLOWED_NAMESPACE,
  LocaleService
} from '@/core/functions/initialization/localeService'

const forge = createForgeContractBuilder<CoreRelations>({ moduleId: 'locales' })

const APPS_DIR = path.join(ROOT_DIR, 'modules')

function getModulesWithLocales(): string[] {
  if (!fs.existsSync(APPS_DIR)) return []

  return fs
    .readdirSync(APPS_DIR)
    .filter(dir => {
      if (dir.startsWith('.')) return false

      const localesPath = path.join(APPS_DIR, dir, 'locales')

      return fs.existsSync(localesPath)
    })
    .map(dir => path.join(APPS_DIR, dir))
}

const listLanguages = forge
  .query({
    description: 'List all languages',
    noAuth: true,
    rateLimit: false,
    input: {},
    output: {
      OK: z.array(
        z.object({
          name: z.string(),
          alternative: z.array(z.string()).optional(),
          icon: z.string(),
          displayName: z.string()
        })
      )
    }
  })
  .callback(async ({ response }) => {
    return response.ok(LocaleService.getLangManifests())
  })

const getLocale = forge
  .query({
    description: 'Retrieve localization strings for namespace',
    noAuth: true,
    input: {
      query: z.object({
        lang: z.string(),
        namespace: z.enum(ALLOWED_NAMESPACE),
        subnamespace: z
          .string()
          .regex(/^$|^@[a-zA-Z0-9_.-]+\/[a-zA-Z0-9_.-]+$|^[a-zA-Z0-9_.-]+$/)
      })
    },
    output: {
      OK: z.record(z.string(), z.any())
    },
    rateLimit: false
  })
  .callback(async ({ query: { lang, namespace, subnamespace }, response }) => {
    const moduleApps = getModulesWithLocales()

    const finalLang = LocaleService.getAllowedLang().find(e =>
      e.includes(lang)
    )?.[0]

    if (!finalLang) {
      return response.notFound()
    }

    let data

    if (namespace === 'apps') {
      const target = moduleApps.find(modulePath => {
        const entry = moduleRegistry.getModuleByPath(modulePath)

        if (!entry) {
          return false
        }

        return (
          entry.name ===
          (subnamespace.startsWith('@lifeforge/')
            ? subnamespace
            : `@lifeforge/${subnamespace}`)
        )
      })

      if (!target) {
        return response.ok({})
      }

      const localePath = path.join(target, 'locales', `${finalLang}.json`)

      if (!fs.existsSync(localePath)) {
        return response.ok({})
      }

      data = JSON.parse(fs.readFileSync(localePath, 'utf-8'))
    } else {
      const systemLocales = LocaleService.getSystemLocales()[finalLang]
      const directData = systemLocales?.[subnamespace]

      if (directData) {
        data = directData
      } else {
        const commonData = subnamespace
          ? systemLocales?.['common']?.[subnamespace]
          : systemLocales?.['common']

        if (commonData) {
          data = commonData
        } else {
          return response.ok({})
        }
      }
    }

    if (
      namespace === 'common' &&
      (!subnamespace || subnamespace === 'sidebar')
    ) {
      const targetToBeInjected = subnamespace ? data : data.sidebar

      const systemLocales = LocaleService.getSystemLocales()[finalLang] ?? {}

      targetToBeInjected.apps = {
        ...Object.fromEntries(
          moduleApps
            .map(modulePath => {
              const localePath = path.join(
                modulePath,
                'locales',
                `${finalLang}.json`
              )

              if (!fs.existsSync(localePath)) {
                return []
              }

              const localeData = JSON.parse(
                fs.readFileSync(localePath, 'utf-8')
              )

              const moduleName =
                moduleRegistry.getModuleByPath(modulePath)?.name ??
                path.basename(modulePath)

              return [
                moduleName,
                {
                  title: localeData.title ?? '',
                  subsections: localeData.subsections ?? {}
                }
              ]
            })
            .filter(e => e.length > 0)
        ),
        ...Object.fromEntries(
          Object.entries(systemLocales)
            .filter(e => 'title' in e[1])
            .map(e => [
              e[0],
              { title: e[1].title, subsections: e[1].subsections || {} }
            ])
        )
      }
    }

    return response.ok(data)
  })

const listUnsupportedModules = forge
  .query({
    description:
      "List modules that do not support the user's currently selected language",
    output: {
      OK: z.array(z.string())
    },
    rateLimit: false
  })
  .callback(async ({ db, response }) => {
    const user = await db.query.users.findFirst()
    const userLanguage = user?.language

    if (!userLanguage) {
      return response.notFound()
    }

    const finalLang = LocaleService.getAllowedLang().find(e =>
      e.includes(userLanguage)
    )?.[0]

    if (!finalLang) {
      return response.notFound()
    }

    const normalizedSelected = finalLang.toLowerCase()

    const unsupported = moduleRegistry.entries
      .filter(
        m => !m.supportedLangs.some(l => l.toLowerCase() === normalizedSelected)
      )
      .map(m => m.name)

    return response.ok(unsupported)
  })

export default forgeRouter({
  listLanguages,
  getLocale,
  listUnsupportedModules
})
