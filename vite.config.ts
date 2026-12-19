import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { getDeploymentBase } from './vite.base'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'local-preview-noindex',
      apply: 'serve',
      transformIndexHtml() {
        return [{ tag: 'meta', attrs: { name: 'robots', content: 'noindex, nofollow' }, injectTo: 'head' }]
      },
    },
  ],
  base: getDeploymentBase(),
  test: {
    environment: 'jsdom',
    fileParallelism: false,
    setupFiles: './src/test-setup.ts',
    testTimeout: 15_000,
  },
})
