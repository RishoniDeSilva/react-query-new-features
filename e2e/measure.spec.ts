import { expect, test } from '@playwright/test'
import { msOf, numberOf, recordApiRequests, resetDemo, saveResult, setServer } from './helpers'

// Every number in the README's "Measured" table comes from this file.
// Run it with `npm run measure`; it rewrites docs/results.json.

test.beforeEach(async ({ page }) => {
  await resetDemo(page)
})

test('Orders: the first screen arrives with its data', async ({ page, browser }) => {
  saveResult('chromium', browser.version())
  const requests = recordApiRequests(page)
  await page.goto('/orders')
  await expect(page.locator('tbody tr').first()).toContainText('104')
  await page.waitForTimeout(1500)

  const forFirstScreen = requests.filter(
    r => r.path === '/api/orders' || r.path === '/api/stats',
  )
  expect(forFirstScreen).toHaveLength(0)

  saveResult('ordersFirstLoad', {
    browserRequestsForFirstScreen: forFirstScreen.length,
    otherBrowserRequests: requests.map(r => r.path),
    note: 'The one other request is the prefetch of page 2.',
  })
})

test('Compare: the same five steps, with and without React Query', async ({ page }) => {
  await page.goto('/compare')
  await page.waitForTimeout(1500)
  const requests = recordApiRequests(page)

  await page.getByTestId('run-scenario').click()
  await expect(page.getByTestId('scenario-done')).toBeVisible({ timeout: 30_000 })

  const plain = {
    requests: await numberOf(page, 'plain-requests'),
    loadingStatesShown: await numberOf(page, 'plain-loading-shown'),
    loadingMs: await msOf(page, 'plain-loading-ms'),
  }
  const reactQuery = {
    requests: await numberOf(page, 'react-query-requests'),
    loadingStatesShown: await numberOf(page, 'react-query-loading-shown'),
    loadingMs: await msOf(page, 'react-query-loading-ms'),
  }

  // The page's own counters must agree with what Chromium actually sent.
  expect(requests.filter(r => r.client === 'plain')).toHaveLength(plain.requests)
  expect(requests.filter(r => r.client === 'react-query')).toHaveLength(reactQuery.requests)
  expect(plain.requests).toBe(7)
  expect(reactQuery.requests).toBe(3)

  saveResult('compare', { plain, reactQuery })
})

for (const kind of ['404', '500'] as const) {
  test(`Error lab: a ${kind} through each retry rule`, async ({ page }) => {
    await page.goto('/errors')
    await page.waitForTimeout(500)
    const requests = recordApiRequests(page)

    await page.getByTestId(`lab-${kind}`).click()
    for (const rule of ['default', 'wrong-field', 'fixed']) {
      await expect(page.getByTestId(`${rule}-shown-after`)).not.toHaveAttribute('data-ms', '', {
        timeout: 30_000,
      })
    }

    const row: Record<string, { requests: number; errorShownAfterMs: number }> = {}
    for (const rule of ['default', 'wrong-field', 'fixed']) {
      const sent = requests.filter(r => r.client === `lab-${rule}`).length
      expect(await numberOf(page, `${rule}-attempts`)).toBe(sent)
      row[rule] = { requests: sent, errorShownAfterMs: await msOf(page, `${rule}-shown-after`) }
    }

    if (kind === '404') {
      expect([row.default.requests, row['wrong-field'].requests, row.fixed.requests]).toEqual([4, 3, 1])
    } else {
      expect([row.default.requests, row['wrong-field'].requests, row.fixed.requests]).toEqual([4, 3, 3])
    }

    saveResult(`errorLab${kind}`, row)
  })
}

test('Order detail: a status change shows at once and rolls back on failure', async ({ page }) => {
  const packed = await (await page.request.get('/api/orders?status=packed')).json()
  const id: number = packed.orders[0].id

  await page.goto(`/orders/${id}`)
  await expect(page.getByTestId('detail-status')).toHaveText('Packed')
  await setServer(page, { down: true })

  const clickedAt = Date.now()
  await page.getByRole('button', { name: 'Mark as shipped' }).click()
  await expect(page.getByTestId('detail-status')).toHaveText('Shipped')
  const optimisticMs = Date.now() - clickedAt

  await expect(page.getByTestId('change-failed')).toBeVisible()
  await expect(page.getByTestId('detail-status')).toHaveText('Packed')
  const rolledBackMs = Date.now() - clickedAt

  saveResult('optimisticUpdate', {
    newStatusOnScreenWithinMs: optimisticMs,
    rolledBackAfterMs: rolledBackMs,
    note: 'Times include Playwright polling, so they are upper bounds.',
  })
})

test('Order detail: a status change the server accepts stays', async ({ page }) => {
  const fresh = await (await page.request.get('/api/orders?status=new')).json()
  const id: number = fresh.orders[0].id

  await page.goto(`/orders/${id}`)
  await expect(page.getByTestId('detail-status')).toHaveText('New')
  await page.getByRole('button', { name: 'Start roasting' }).click()

  await expect(page.getByTestId('detail-status')).toHaveText('Roasting', { timeout: 300 })
  await expect(page.getByText('Saving.')).toBeHidden({ timeout: 5_000 })
  await expect(page.getByTestId('detail-status')).toHaveText('Roasting')
  await expect(page.getByTestId('change-failed')).toHaveCount(0)

  const saved = await (await page.request.get(`/api/orders/${id}`)).json()
  expect(saved.status).toBe('roasting')
})

test('Orders: a failed refresh keeps the list on screen', async ({ page }) => {
  await page.goto('/orders')
  await expect(page.locator('tbody tr')).toHaveCount(8)
  await setServer(page, { down: true })

  await page.getByRole('button', { name: 'Refresh' }).click()

  await expect(page.getByTestId('refresh-failed')).toBeVisible({ timeout: 15_000 })
  await expect(page.locator('tbody tr')).toHaveCount(8)
})
