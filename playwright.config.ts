import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  outputDir: 'node_modules/.cache/playwright',
  // Uses the installed Chrome, so no separate browser download is needed.
  use: { baseURL: 'http://localhost:4173', channel: 'chrome' },
  webServer: { command: 'npm run build && npm run preview -- --port 4173 --strictPort', port: 4173 },
})
