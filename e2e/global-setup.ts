import { writeFileSync } from 'node:fs'

// Starts a fresh docs/results.json for this run; each test adds its own key.
export default function globalSetup() {
  writeFileSync(
    'docs/results.json',
    `${JSON.stringify(
      {
        measuredOn: new Date().toISOString().slice(0, 10),
        setup: 'next start (production build), Chromium, simulated latency 600 ms per request',
      },
      null,
      2,
    )}\n`,
  )
}
