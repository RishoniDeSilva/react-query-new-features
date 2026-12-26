export const ORDER_STATUSES = [
  'new',
  'roasting',
  'packed',
  'shipped',
  'delivered',
  'cancelled',
] as const

export type OrderStatus = (typeof ORDER_STATUSES)[number]

export type OrderLine = {
  product: string
  bags: number
  unitPriceCents: number
}

export type Order = {
  id: number
  cafe: string
  city: string
  status: OrderStatus
  placedAt: string
  lines: OrderLine[]
  totalCents: number
}

export type OrderSummary = Omit<Order, 'lines'> & { bagCount: number }

export type OrderPage = {
  orders: OrderSummary[]
  page: number
  pageCount: number
  total: number
}

export type OrderStats = {
  counts: Record<OrderStatus, number>
  total: number
}

export type OrderFilters = {
  status: OrderStatus | 'all'
  page: number
}

export const PAGE_SIZE = 8
