import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: 'e2e',
  outputDir: 'node_modules/.cache/playwright',
  // Without a window Chrome draws the glass on the processor, so tests side by side only slow each other down.
  workers: 1,
  // On a busy computer, checking all 2,240 colours of the Library takes longer than the usual 30 seconds.
  timeout: 60_000,
  // Uses the installed Chrome, so no separate browser download is needed.
  use: {
    baseURL: 'http://localhost:4173',
    channel: 'chrome',
    // As on later visits. guide.spec.ts tests the first one.
    storageState: { cookies: [], origins: [{ origin: 'http://localhost:4173', localStorage: ['', '-contrast', '-image', '-picture', '-gradients', '-library'].map((screen) => ({ name: `colorstudio:guide-seen${screen}`, value: '1' })) }] },
  },
  webServer: { command: 'npm run build && npm run preview -- --port 4173 --strictPort', port: 4173 },
})
