import { defineConfig } from 'vitest/config'
import { fileURLToPath } from 'node:url'

export default defineConfig({
  resolve: {
    alias: {
      '@timeflow/types': fileURLToPath(new URL('../../packages/types/src/index.ts', import.meta.url)),
      '@timeflow/validation': fileURLToPath(
        new URL('../../packages/validation/src/index.ts', import.meta.url)
      )
    }
  },
  test: {
    environment: 'node',
    globalSetup: ['tests/global-setup.ts'],
    setupFiles: ['tests/setup.ts'],
    include: ['tests/**/*.test.ts'],
    testTimeout: 20000,
    hookTimeout: 30000,
    fileParallelism: false
  }
})