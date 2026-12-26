import {
  ORDER_STATUSES,
  PAGE_SIZE,
  type Order,
  type OrderFilters,
  type OrderPage,
  type OrderStats,
  type OrderStatus,
  type OrderSummary,
} from '@/lib/orders/types'
import { NEXT_STATUSES } from '@/lib/orders/status'

const CAFES: Array<[string, string]> = [
  ['Corner Cup', 'Leeds'],
  ['Harbour Street Café', 'Bristol'],
  ['Northside Espresso', 'Manchester'],
  ['Lantern Coffee', 'Bath'],
  ['Second Shot', 'Brighton'],
  ['Elm and Oak', 'Oxford'],
  ['Tram Stop Café', 'Sheffield'],
  ['Copper Kettle', 'Norwich'],
  ['Window Seat', 'Cardiff'],
  ['Little Bean', 'Exeter'],
  ['Platform Four', 'Glasgow'],
  ['Morning Bell', 'York'],
]

const PRODUCTS: Array<[string, number]> = [
  ['House espresso, 1 kg', 1900],
  ['Colombia Huila, 1 kg', 2400],
  ['Ethiopia Guji, 1 kg', 2900],
  ['Brazil Cerrado, 1 kg', 2100],
  ['Decaf Peru, 1 kg', 2300],
  ['Guatemala Antigua, 1 kg', 2600],
]

const ORDER_COUNT = 46
const NEWEST = Date.UTC(2026, 11, 1, 9, 0)

/** Small seeded PRNG, so every server start has the same orders. */
function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function statusForAge(index: number, roll: number): OrderStatus {
  if (roll < 0.06) return 'cancelled'
  if (index < 3) return 'new'
  if (index < 9) return roll < 0.45 ? 'new' : roll < 0.75 ? 'roasting' : 'packed'
  if (index < 16) return roll < 0.4 ? 'roasting' : roll < 0.8 ? 'packed' : 'shipped'
  if (index < 26) return roll < 0.5 ? 'packed' : 'shipped'
  if (index < 34) return roll < 0.4 ? 'shipped' : 'delivered'
  return 'delivered'
}

function seed(): Order[] {
  const next = random(42)
  return Array.from({ length: ORDER_COUNT }, (_, index) => {
    const [cafe, city] = CAFES[Math.floor(next() * CAFES.length)]
    const lineCount = 1 + Math.floor(next() * 3)
    const products = [...PRODUCTS].sort(() => next() - 0.5).slice(0, lineCount)
    const lines = products.map(([product, unitPriceCents]) => ({
      product,
      bags: 2 + Math.floor(next() * 10),
      unitPriceCents,
    }))

    return {
      id: 1001 + (ORDER_COUNT - 1 - index),
      cafe,
      city,
      status: statusForAge(index, next()),
      placedAt: new Date(NEWEST - index * 13 * 3600_000).toISOString(),
      lines,
      totalCents: lines.reduce((sum, l) => sum + l.bags * l.unitPriceCents, 0),
    }
  })
}

// Kept on globalThis so route handlers and server components share one copy,
// and a dev reload does not reseed it.
const store = globalThis as typeof globalThis & { __orders?: Order[] }

function orders(): Order[] {
  return (store.__orders ??= seed())
}

export function resetOrders() {
  store.__orders = seed()
}

function summarise({ lines, ...order }: Order): OrderSummary {
  return { ...order, bagCount: lines.reduce((sum, l) => sum + l.bags, 0) }
}

export function listOrders({ status, page }: OrderFilters): OrderPage {
  const matching = orders().filter(o => status === 'all' || o.status === status)
  const pageCount = Math.max(1, Math.ceil(matching.length / PAGE_SIZE))
  const start = (page - 1) * PAGE_SIZE

  return {
    orders: matching.slice(start, start + PAGE_SIZE).map(summarise),
    page,
    pageCount,
    total: matching.length,
  }
}

export function getOrder(id: number): Order | undefined {
  return orders().find(o => o.id === id)
}

export function getStats(): OrderStats {
  const counts = Object.fromEntries(ORDER_STATUSES.map(s => [s, 0])) as Record<
    OrderStatus,
    number
  >
  for (const order of orders()) counts[order.status] += 1
  return { counts, total: orders().length }
}

export type StatusChange =
  | { ok: true; order: Order }
  | { ok: false; reason: 'not-found' | 'not-allowed' }

export function changeStatus(id: number, status: OrderStatus): StatusChange {
  const order = getOrder(id)
  if (!order) return { ok: false, reason: 'not-found' }
  if (!NEXT_STATUSES[order.status].includes(status)) {
    return { ok: false, reason: 'not-allowed' }
  }
  order.status = status
  return { ok: true, order }
}
