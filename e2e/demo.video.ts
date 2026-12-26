import { expect, test, type Page } from '@playwright/test'
import { msOf, numberOf, resetDemo, setServer } from './helpers'

// A scripted tour for the README video. Captions are drawn into the page, so
// the recording explains itself without sound. Numbers in the captions are read
// from the page, never typed in.

async function say(page: Page, text: string, holdMs = 2500) {
  await page.evaluate(caption => {
    let box = document.getElementById('demo-caption')
    if (!box) {
      box = document.createElement('div')
      box.id = 'demo-caption'
      Object.assign(box.style, {
        position: 'fixed',
        top: '68px',
        right: '24px',
        zIndex: '1000',
        maxWidth: '560px',
        padding: '12px 22px',
        borderRadius: '8px',
        background: '#2f6feb',
        color: '#fff',
        font: '600 22px/1.35 var(--font-sans), system-ui, sans-serif',
        textAlign: 'left',
        boxShadow: '0 8px 24px rgb(29 39 51 / 0.25)',
      })
      document.body.append(box)
    }
    box.textContent = caption
  }, text)
  await page.waitForTimeout(holdMs)
}

const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} s`

async function scrollTo(page: Page, selector: string, offset = 150) {
  await page.evaluate(
    ([sel, off]) => {
      const top = document.querySelector(sel as string)!.getBoundingClientRect().top
      window.scrollBy({ top: top - (off as number), behavior: 'instant' })
    },
    [selector, offset],
  )
}

test('demo tour', async ({ page }) => {
  await resetDemo(page)

  // Home
  await page.goto('/')
  await say(page, 'React Query in practice: an orders tool for a coffee roaster', 3500)

  // Compare
  await page.getByRole('link', { name: 'Compare', exact: true }).first().click()
  await expect(page.getByTestId('run-scenario')).toBeEnabled()
  await scrollTo(page, '[data-testid="run-scenario"]', 140)
  await say(page, 'The same screen, built two ways. Watch the request counters.', 3000)
  await page.getByTestId('run-scenario').click()
  await say(page, 'Open, open an order, go back, and again', 500)
  await expect(page.getByTestId('scenario-done')).toBeVisible({ timeout: 30_000 })
  const plain = await numberOf(page, 'plain-requests')
  const query = await numberOf(page, 'react-query-requests')
  const plainMs = await msOf(page, 'plain-loading-ms')
  const queryMs = await msOf(page, 'react-query-loading-ms')
  await say(
    page,
    `Hand-written hook: ${plain} requests, ${seconds(plainMs)} of loading. React Query: ${query} requests, ${seconds(queryMs)}.`,
    4500,
  )

  // Orders
  await page.getByRole('link', { name: 'Orders', exact: true }).first().click()
  await expect(page.locator('tbody tr').first()).toBeVisible()
  await say(page, 'Orders: the first screen arrives with its data from the server', 3000)
  await say(page, 'Page 2 was fetched in advance, so Next opens at once', 1500)
  await page.getByRole('button', { name: 'Next' }).click()
  await page.waitForTimeout(1500)
  await say(page, 'A new filter: the old list stays, dimmed, while the new one loads', 800)
  await page.getByRole('button', { name: /^Packed/ }).click()
  await page.waitForTimeout(2200)

  const firstRow = page.locator('tbody tr a').first()
  await say(page, 'Pointing at an order fetches it before the click', 600)
  await firstRow.hover()
  await page.waitForTimeout(1600)
  await firstRow.click()
  await expect(page.getByTestId('detail-status')).toBeVisible()
  await say(page, 'So the order page opens with no wait', 2200)

  // Optimistic update and rollback
  await say(page, 'Now make the server slow and broken, then change the status', 1800)
  await page.getByTestId('latency-select').selectOption('2000')
  await page.getByTestId('server-down').check()
  await page.waitForTimeout(800)
  await page.locator('section[aria-labelledby="change-status"] button').first().click()
  await say(page, 'The new status shows at once, before the server answers…', 1600)
  await expect(page.getByTestId('change-failed')).toBeVisible()
  await say(page, '…and goes back, with a clear message, when the server says no', 3500)
  await page.getByTestId('server-down').uncheck()
  await page.getByTestId('latency-select').selectOption('600')

  // Error lab
  await page.getByRole('link', { name: 'Error lab', exact: true }).first().click()
  await expect(page.getByTestId('lab-404')).toBeVisible()
  await scrollTo(page, '[data-testid="lab-404"]', 140)
  await say(page, 'A 404 will not get better. Retrying it only delays the message.', 3000)
  await page.getByTestId('lab-404').click()
  for (const rule of ['default', 'wrong-field', 'fixed']) {
    await expect(page.getByTestId(`${rule}-shown-after`)).not.toHaveAttribute('data-ms', '', {
      timeout: 30_000,
    })
  }
  const def = await numberOf(page, 'default-attempts')
  const defMs = await msOf(page, 'default-shown-after')
  const fixedMs = await msOf(page, 'fixed-shown-after')
  await say(
    page,
    `Library default: ${def} requests, error after ${seconds(defMs)}. The fixed rule: 1 request, ${seconds(fixedMs)}.`,
    4500,
  )

  await setServer(page, { down: false })
  await page.goto('/')
  await say(page, 'The code, the tests and how each number was measured are in the README', 3500)
})
