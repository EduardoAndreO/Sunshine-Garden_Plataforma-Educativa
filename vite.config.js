import { defineConfig } from 'vite';

// Vite multi-página: cada página nueva se agrega como entrada en build.rollupOptions.input (F3).
export default defineConfig({
  test: {
    environment: 'node',
    // Los E2E (tests/e2e) los corre Playwright, no Vitest.
    include: ['tests/unit/**/*.test.js', 'tests/integration/**/*.test.js'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'lcov'],
      include: ['src/**/*.js'],
    },
  },
});
