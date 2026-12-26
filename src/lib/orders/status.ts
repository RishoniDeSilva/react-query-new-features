import type { OrderStatus } from './types'

export const STATUS_LABEL: Record<OrderStatus, string> = {
  new: 'New',
  roasting: 'Roasting',
  packed: 'Packed',
  shipped: 'Shipped',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

/** Where an order can go next. The API refuses any other move with a 409. */
export const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  new: ['roasting', 'cancelled'],
  roasting: ['packed', 'cancelled'],
  packed: ['shipped', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
}

export const OPEN_STATUSES: OrderStatus[] = ['new', 'roasting', 'packed']
