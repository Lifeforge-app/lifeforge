import path from 'path'
import { defineConfig } from 'vite'

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@modules': path.resolve(__dirname, '../../modules'),
      crypto: 'node:crypto'
    }
  },
  build: {
    ssr: './src/index.ts',
    outDir: 'dist',
    target: 'node22',
    minify: true,
    rollupOptions: {
      output: { entryFileNames: 'server.js' },
      external: ['@lifeforge/drizzle', '@lifeforge/server-utils']
    }
  },
  define: {
    'process.env.NODE_ENV': JSON.stringify('production')
  }
})
