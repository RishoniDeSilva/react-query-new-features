import { readFileSync, writeFileSync } from 'node:fs'
import type { Page, Request } from '@playwright/test'

export async function resetDemo(page: Page) {
  await page.request.post('/api/dev/reset')
}

export async function setServer(page: Page, settings: { latencyMs?: number; down?: boolean }) {
  await page.request.put('/api/dev/settings', { data: settings })
}

/** Every API request the page sends, as Chromium saw it, tagged by demo client. */
export function recordApiRequests(page: Page) {
  const requests: Array<{ client: string; method: string; path: string }> = []
  page.on('request', (request: Request) => {
    const client = request.headers()['x-demo-client']
    if (!client) return
    const url = new URL(request.url())
    requests.push({ client, method: request.method(), path: url.pathname + url.search })
  })
  return requests
}

export const msOf = async (page: Page, testId: string) =>
  Number(await page.getByTestId(testId).getAttribute('data-ms'))

export const numberOf = async (page: Page, testId: string) =>
  Number(await page.getByTestId(testId).textContent())

/** Adds one measurement to docs/results.json straight away, so a later failure cannot lose it. */
export function saveResult(key: string, value: unknown) {
  const file = 'docs/results.json'
  const current = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>
  writeFileSync(file, `${JSON.stringify({ ...current, [key]: value }, null, 2)}\n`)
}
