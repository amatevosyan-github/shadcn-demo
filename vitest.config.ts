import { defineVitestConfig } from '@nuxt/test-utils/config'

export default defineVitestConfig({
  test: {
    environment: 'nuxt',
    environmentOptions: {
      nuxt: {
        domEnvironment: 'happy-dom'
      }
    },
    setupFiles: ['./test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'test/',
        '**/*.spec.ts',
        '**/*.test.ts',
        '**/types/**',
        '**/*.config.ts',
        'docs/'
      ]
    },
    globals: true,
    includeSource: ['app/**/*.{ts,vue}'],
    exclude: ['node_modules', 'docs']
  }
})

