import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { getDeploymentBase } from './vite.base'

export default defineConfig({
  plugins: [react()],
  base: getDeploymentBase(),
  test: {
    environment: 'jsdom',
    fileParallelism: false,
    setupFiles: './src/test-setup.ts',
    testTimeout: 15_000,
  },
})
