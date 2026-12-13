import { defineConfig, devices } from '@playwright/test';

// End-to-end checks on the built site in real Chromium (WebGL through SwiftShader).
// Runs in CI; locally: npm run build && npx playwright install chromium && npm run test:e2e
export default defineConfig({
  testDir: 'tests/e2e',
  // Software WebGL is slow, so the city takes a while to build and each frame is costly.
  timeout: 240_000,
  expect: { timeout: 20_000 },
  retries: process.env.CI ? 1 : 0,
  // One browser at a time in CI, so two software renderers don't fight over two cores.
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: process.env.E2E_URL ?? 'http://127.0.0.1:4173',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', use: { ...devices['Pixel 7'] } }
  ],
  webServer: process.env.E2E_URL
    ? undefined
    : {
        command: 'npm run preview -- --host 127.0.0.1',
        url: 'http://127.0.0.1:4173',
        reuseExistingServer: !process.env.CI
      }
});
