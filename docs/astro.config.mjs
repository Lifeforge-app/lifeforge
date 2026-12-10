import { unified } from '@astrojs/markdown-remark'
import mdx from '@astrojs/mdx'
import react from '@astrojs/react'
import sitemap from '@astrojs/sitemap'
import { defineConfig } from 'astro/config'
import path from 'node:path'
import remarkGfm from 'remark-gfm'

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
