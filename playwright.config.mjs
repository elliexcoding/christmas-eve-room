import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:4173/christmas-eve-room/'

export default defineConfig({
  testDir: './tests/browser',
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: { baseURL, reducedMotion: 'reduce' },
  webServer: {
    command: 'pnpm run preview --host 127.0.0.1 --port 4173 --strictPort --base=/christmas-eve-room/',
    url: baseURL,
  },
})
