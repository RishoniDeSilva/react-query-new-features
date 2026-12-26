import { ORDER_STATUSES, type OrderFilters, type OrderStatus } from './types'

type SearchParamsLike =
  | URLSearchParams
  | Record<string, string | string[] | undefined>

function read(params: SearchParamsLike, key: string): string | undefined {
  if (params instanceof URLSearchParams) return params.get(key) ?? undefined
  const value = params[key]
  return Array.isArray(value) ? value[0] : value
}

const isStatus = (value: string | undefined): value is OrderStatus =>
  ORDER_STATUSES.includes(value as OrderStatus)

/** The URL is the source of truth for filters, on the server and in the browser. */
export function parseOrderFilters(params: SearchParamsLike): OrderFilters {
  const status = read(params, 'status')
  const page = Number(read(params, 'page'))

  return {
    status: isStatus(status) ? status : 'all',
    page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

export function toSearch(filters: OrderFilters): string {
  const params = new URLSearchParams()
  if (filters.status !== 'all') params.set('status', filters.status)
  if (filters.page > 1) params.set('page', String(filters.page))
  const search = params.toString()
  return search ? `?${search}` : ''
}
