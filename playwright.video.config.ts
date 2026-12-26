import { defineConfig, devices } from '@playwright/test'

const PORT = 3100
const size = { width: 1440, height: 900 }

// Records the demo tour in e2e/demo.video.ts. `npm run demo:video` then turns
// the recording into docs/demo.mp4 and docs/demo.gif.
export default defineConfig({
  testDir: 'e2e',
  testMatch: '*.video.ts',
  outputDir: 'test-results-video',
  workers: 1,
  timeout: 180_000,
  reporter: 'list',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: `http://localhost:${PORT}`,
    viewport: size,
    deviceScaleFactor: 1,
    video: { mode: 'on', size },
  },
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
  },
})
