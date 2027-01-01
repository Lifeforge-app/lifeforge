import z from 'zod'

import { createCache } from '@/core/functions/cache'

import forge from '../forge'

const GOOGLE_FONT_SCHEMA = z.object({
  family: z.string(),
  variants: z.array(z.string()),
  subsets: z.array(z.string()),
  version: z.string(),
  lastModified: z.string(),
  files: z.object({
    regular: z.string().optional(),
    italic: z.string().optional(),
    '500': z.string().optional(),
    '600': z.string().optional(),
    '700': z.string().optional(),
    '800': z.string().optional(),
    '100': z.string().optional(),
    '200': z.string().optional(),
    '300': z.string().optional(),
    '900': z.string().optional(),
    '100italic': z.string().optional(),
    '200italic': z.string().optional(),
    '300italic': z.string().optional(),
    '500italic': z.string().optional(),
    '600italic': z.string().optional(),
    '700italic': z.string().optional(),
    '800italic': z.string().optional(),
    '900italic': z.string().optional()
  }),
  category: z.enum([
    'display',
    'handwriting',
    'monospace',
    'sans-serif',
    'serif'
  ]),
  kind: z.literal('webfonts#webfont'),
  menu: z.string(),
  colorCapabilities: z.array(z.enum(['COLRv0', 'COLRv1', 'SVG'])).optional()
})

type GoogleFontItem = z.infer<typeof GOOGLE_FONT_SCHEMA>

type GoogleFontResult = {
  enabled: boolean
  items: GoogleFontItem[]
}

const FONT_CACHE = createCache<GoogleFontResult>('google-fonts', {
  stdTTL: 86400
})

const GOOGLE_FONT_OUTPUT = z.object({
  enabled: z.boolean(),
  items: z.array(GOOGLE_FONT_SCHEMA).optional()
})

async function getGoogleFontByFamily(
  family: string,
  getAPIKey: () => Promise<string>
): Promise<GoogleFontResult> {
  const cacheKey = `getGoogleFont:${family}`

  const cached = FONT_CACHE.get(cacheKey)

  if (cached) {
    return cached
  }

  const key = await getAPIKey().catch(() => null)

  if (!key) {
    return {
      enabled: false,
      items: []
    }
  }

  const target = `https://www.googleapis.com/webfonts/v1/webfonts?family=${encodeURIComponent(family)}&key=${key}`

  const r = await fetch(target)

  const data = await r.json()

  const result: GoogleFontResult = {
    enabled: true,
    items: data.items
  }

  FONT_CACHE.set(cacheKey, result)

  return result
}

export const list = forge
  .query({
    description: 'Retrieve available Google Fonts',
    input: {},
    output: {
      OK: z.object({
        enabled: z.boolean(),
        items: z.array(GOOGLE_FONT_SCHEMA)
      })
    }
  })
  .callback(
    async ({
      core: {
        api: { getAPIKey }
      },
      response
    }) => {
      const cached = FONT_CACHE.get('listGoogleFonts')

      if (cached) {
        return response.ok(cached)
      }

      const key = await getAPIKey('gcloud')

      if (!key) {
        return response.ok({
          enabled: false,
          items: []
        })
      }

      const target = `https://www.googleapis.com/webfonts/v1/webfonts?key=${key}`

      const r = await fetch(target)

      const data = await r.json()

      const result: GoogleFontResult = {
        enabled: true,
        items: data.items
      }

      FONT_CACHE.set('listGoogleFonts', result)

      return response.ok(result)
    }
  )

export const get = forge
  .query({
    description: 'Get details of a specific Google Font',
    input: {
      query: z.object({
        family: z.string()
      })
    },
    output: {
      OK: GOOGLE_FONT_OUTPUT
    }
  })
  .callback(
    async ({
      query: { family },
      core: {
        api: { getAPIKey }
      },
      response
    }) => {
      return response.ok(
        await getGoogleFontByFamily(family, () => getAPIKey('gcloud'))
      )
    }
  )

export const getForLogin = forge
  .query({
    description: 'Get details of the Google Font selected for the login page',
    noAuth: true,
    input: {},
    output: {
      OK: GOOGLE_FONT_OUTPUT
    }
  })
  .callback(
    async ({
      db,
      core: {
        api: { getAPIKey }
      },
      response
    }) => {
      const user = await db.query.users.findFirst()

      if (
        !user ||
        !user.applyThemeToLogin ||
        !user.fontFamily ||
        user.fontFamily.startsWith('custom:')
      ) {
        return response.unauthorized()
      }

      return response.ok(
        await getGoogleFontByFamily(user.fontFamily, () => getAPIKey('gcloud'))
      )
    }
  )
