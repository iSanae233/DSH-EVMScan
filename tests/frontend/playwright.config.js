import { defineConfig } from '@playwright/test'

export default defineConfig({
  forbidOnly: !!process.env.CI,
  reporter: 'list',
  use: { channel: process.env.PW_CHANNEL, screenshot: 'only-on-failure', trace: 'retain-on-failure' },
  projects: [360, 390, 768, 1100].map((width) => ({
    name: 'chromium-' + width,
    use: {
      viewport: { width, height: 900 },
      colorScheme: width === 768 ? 'light' : 'dark',
    },
  })),
})
