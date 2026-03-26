import { defineConfig } from 'vitest/config'

/** Pure util tests use `node` env; use `@nuxt/test-utils` + `environment: nuxt` when testing Vue components. */
export default defineConfig({
  test: {
    environment: 'node',
    include: ['test/**/*.spec.ts'],
  },
})
