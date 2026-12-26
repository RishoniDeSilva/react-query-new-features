import { queryOptions } from '@tanstack/react-query'
import { fetchOrder, fetchOrders, fetchStats } from '@/lib/api/orders'
import type { OrderFilters } from './types'

/**
 * Every order key in one place. They nest, so one call can reach a group:
 * `invalidateQueries({ queryKey: orderKeys.all })` refreshes lists, details and stats.
 */
export const orderKeys = {
  all: ['orders'] as const,
  lists: () => [...orderKeys.all, 'list'] as const,
  list: (filters: OrderFilters) => [...orderKeys.lists(), filters] as const,
  details: () => [...orderKeys.all, 'detail'] as const,
  detail: (id: number) => [...orderKeys.details(), id] as const,
  stats: () => [...orderKeys.all, 'stats'] as const,
}

// Key and fetcher travel together, so `useQuery`, `prefetchQuery` and
// `getQueryData` can never disagree on either. `client` only tags the request
// in the network panel.

export const orderListQuery = (filters: OrderFilters, client?: string) =>
  queryOptions({
    queryKey: orderKeys.list(filters),
    queryFn: ({ signal }) => fetchOrders(filters, { signal, client }),
  })

export const orderDetailQuery = (id: number, client?: string) =>
  queryOptions({
    queryKey: orderKeys.detail(id),
    queryFn: ({ signal }) => fetchOrder(id, { signal, client }),
  })

export const orderStatsQuery = (client?: string) =>
  queryOptions({
    queryKey: orderKeys.stats(),
    queryFn: ({ signal }) => fetchStats({ signal, client }),
  })
