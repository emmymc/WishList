import { defineConfig, devices } from '@playwright/test';
const chrome = { channel: 'chrome' };
export default defineConfig({
  testDir: 'tests',
  timeout: 60000,
  fullyParallel: true,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:8080', ...chrome },
  webServer: { command: 'node scripts/serve.js docs 8080', port: 8080, reuseExistingServer: true },
  projects: [
    { name: 'iphone', testIgnore: /emulator/, use: { ...devices['iPhone 13'], defaultBrowserType: 'chromium', ...chrome } },
    { name: 'android', testIgnore: /emulator/, use: { ...devices['Pixel 7'], ...chrome } },
    { name: 'ipad', testIgnore: /emulator/, use: { ...devices['iPad Pro 11'], defaultBrowserType: 'chromium', ...chrome } },
    { name: 'desktop', testIgnore: /emulator/, use: { viewport: { width: 1366, height: 900 }, ...chrome } },
    { name: 'firebase-emulator', testMatch: /emulator/, use: { viewport: { width: 390, height: 844 }, ...chrome } }
  ]
});
