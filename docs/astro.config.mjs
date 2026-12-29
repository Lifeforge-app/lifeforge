import { unified } from '@astrojs/markdown-remark'
import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import { defineConfig } from 'astro/config'
import path from 'node:path'
import remarkGfm from 'remark-gfm'

/** Renders the custom 404 page for trailing-slash URLs in dev instead of Astro's hint page. */
const trailingSlash404 = {
  name: 'trailing-slash-404',
  configureServer(server) {
    return () => {
      server.middlewares.stack.unshift({
        route: '',
        handle(req, _res, next) {
          if (req.url) {
            const url = new URL(req.url, 'http://localhost')
            const isInternal =
              url.pathname.startsWith('/@') ||
              url.pathname.startsWith('/__vite') ||
              url.pathname.startsWith('/node_modules/')

            if (
              !isInternal &&
              url.pathname !== '/' &&
              url.pathname.endsWith('/')
            ) {
              req.url = `/__not-found${url.search}`
            }
          }
          next()
        }
      })
    }
  }
}

export default defineConfig({
  site: 'https://docs.lifeforge.dev',
  trailingSlash: 'never',
  build: {
    format: 'file'
  },
  integrations: [
    react(),
    mdx(),
    sitemap({
      filter: page =>
        !page.endsWith('/404') && page !== 'https://docs.lifeforge.dev/'
    })
  ],
  markdown: {
    processor: unified({ remarkPlugins: [remarkGfm] }),
    shikiConfig: {
      themes: {
        light: 'github-light',
        dark: 'github-dark'
      },
      wrap: true
    }
  },
  vite: {
    plugins: [trailingSlash404],
    ssr: {
      noExternal: ['@lifeforge/ui', 'rrule', 'lodash', 'lodash-es']
    },
    resolve: {
      dedupe: ['@iconify/react', 'react', 'react-dom'],
      alias: {
        '@': path.resolve('./src'),
        lodash: path.resolve('./src/shims/lodash.ts'),
        '@iconify/collections': path.resolve(
          './src/shims/iconify-collections.ts'
        )
      }
    }
  }
})
