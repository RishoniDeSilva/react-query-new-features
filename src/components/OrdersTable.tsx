import Link from 'next/link'
import { formatMoney, formatPlacedAt } from '@/lib/format'
import type { OrderSummary } from '@/lib/orders/types'
import { StatusPill } from './StatusPill'

type Props = {
  orders: OrderSummary[] | undefined
  /** Rows to sketch while there is nothing to show yet. */
  skeletonRows?: number
  /** Dims the rows: they belong to the previous filter or page. */
  placeholder?: boolean
  href?: (id: number) => string
  /** Hover or focus on a row: the moment to prefetch it. */
  onIntent?: (id: number) => void
  compact?: boolean
}

export function OrdersTable({
  orders,
  skeletonRows = 8,
  placeholder = false,
  href,
  onIntent,
  compact = false,
}: Props) {
  return (
    <table className="table" data-placeholder={placeholder} aria-busy={!orders}>
      <thead>
        <tr>
          <th scope="col">Order</th>
          <th scope="col">Café</th>
          {!compact && <th scope="col">City</th>}
          {!compact && <th scope="col">Placed (UTC)</th>}
          <th scope="col" className="numeric">
            Total
          </th>
          <th scope="col">Status</th>
        </tr>
      </thead>
      <tbody>
        {!orders &&
          Array.from({ length: skeletonRows }, (_, index) => (
            <tr key={index}>
              <td colSpan={compact ? 4 : 6}>
                <span className="skeleton" />
              </td>
            </tr>
          ))}
        {orders?.map(order => (
          <tr
            key={order.id}
            onMouseEnter={onIntent && (() => onIntent(order.id))}
            onFocus={onIntent && (() => onIntent(order.id))}
          >
            <td>
              {href ? (
                <Link className="row-link" href={href(order.id)}>
                  {order.id}
                </Link>
              ) : (
                order.id
              )}
            </td>
            <td>{order.cafe}</td>
            {!compact && <td>{order.city}</td>}
            {!compact && <td>{formatPlacedAt(order.placedAt)}</td>}
            <td className="numeric">{formatMoney(order.totalCents)}</td>
            <td>
              <StatusPill status={order.status} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
