import { defineConfig } from 'vitest/config';

// Boot smoke test: runs the real engine in jsdom with a stand-in WebGL renderer (see tests/smoke/setup.ts).
export default defineConfig({
  test: {
    include: ['tests/smoke/**/*.test.ts'],
    environment: 'jsdom',
    setupFiles: ['tests/smoke/setup.ts'],
    testTimeout: 120_000,
    pool: 'forks'
  }
});
