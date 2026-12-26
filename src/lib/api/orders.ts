import { apiFetch, type RequestOptions } from './apiFetch'
import { toSearch } from '@/lib/orders/filters'
import type {
  Order,
  OrderFilters,
  OrderPage,
  OrderStats,
  OrderStatus,
} from '@/lib/orders/types'

type Options = Pick<RequestOptions, 'signal' | 'client' | 'headers'>

export const fetchOrders = (filters: OrderFilters, options?: Options) =>
  apiFetch<OrderPage>(`/api/orders${toSearch(filters)}`, options)

export const fetchOrder = (id: number, options?: Options) =>
  apiFetch<Order>(`/api/orders/${id}`, options)

export const fetchStats = (options?: Options) =>
  apiFetch<OrderStats>('/api/stats', options)

export const patchOrderStatus = (id: number, status: OrderStatus) =>
  apiFetch<Order>(`/api/orders/${id}`, { method: 'PATCH', body: { status } })
