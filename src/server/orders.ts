import type { OrderFilters } from '@/lib/orders/types'
import { simulateNetwork } from './network'
import { getStats, listOrders } from './store'

// What a server component calls to prefetch. It pays the same latency as the
// API, so the first-load numbers stay honest.

export async function loadOrders(filters: OrderFilters) {
  await simulateNetwork()
  return listOrders(filters)
}

export async function loadStats() {
  await simulateNetwork()
  return getStats()
}
