import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  forbidOnly: !!process.env.CI,
  use: { ...devices['Desktop Chrome'], channel: 'chrome', baseURL: 'http://127.0.0.1:4176' },
  webServer: { command: 'python3 -m http.server 4176 --bind 127.0.0.1', port: 4176 },
});
