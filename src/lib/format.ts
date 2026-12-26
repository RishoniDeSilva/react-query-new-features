const money = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' })

// A fixed time zone, so the server and the browser print the same text
// (a mismatch would break hydration).
const dateTime = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'UTC',
})

const clock = new Intl.DateTimeFormat('en-GB', { timeStyle: 'medium' })

export const formatMoney = (cents: number) => money.format(cents / 100)
export const formatPlacedAt = (iso: string) => dateTime.format(new Date(iso))
/** Browser-only: for "updated at" times that are never rendered on the server. */
export const formatClock = (ms: number) => clock.format(new Date(ms))
