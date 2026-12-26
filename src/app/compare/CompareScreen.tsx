import { OrdersTable } from '@/components/OrdersTable'
import { StatusPill } from '@/components/StatusPill'
import { formatMoney } from '@/lib/format'
import { OPEN_STATUSES, STATUS_LABEL } from '@/lib/orders/status'
import { ORDER_STATUSES, type Order, type OrderPage, type OrderStats } from '@/lib/orders/types'
import { useLoadingMark } from './loadingMeter'
import styles from './compare.module.css'

// The same screen for both columns. Only the data hooks behind it differ.

export const LIST_ROWS = 5

function LoadingLine({ width = '100%' }: { width?: string }) {
  return <span className="skeleton" style={{ width }} />
}

export function OpenOrdersBadge({ stats }: { stats: OrderStats | undefined }) {
  useLoadingMark(!stats)
  if (!stats) return <LoadingLine width="88px" />
  const open = OPEN_STATUSES.reduce((sum, status) => sum + stats.counts[status], 0)
  return <span className={styles.badge}>{open} open orders</span>
}

export function StatusCounts({ stats }: { stats: OrderStats | undefined }) {
  useLoadingMark(!stats)
  return (
    <ul className={styles.counts}>
      {ORDER_STATUSES.map(status => (
        <li key={status}>
          <span>{STATUS_LABEL[status]}</span>
          {stats ? <span>{stats.counts[status]}</span> : <LoadingLine width="20px" />}
        </li>
      ))}
    </ul>
  )
}

export function OrderListPanel({ page }: { page: OrderPage | undefined }) {
  useLoadingMark(!page)
  if (!page) {
    return (
      <div className={styles.panelLoading}>
        {Array.from({ length: LIST_ROWS }, (_, index) => (
          <LoadingLine key={index} />
        ))}
      </div>
    )
  }
  return <OrdersTable orders={page.orders.slice(0, LIST_ROWS)} compact />
}

export function OrderPanel({ order }: { order: Order | undefined }) {
  useLoadingMark(!order)
  if (!order) {
    return (
      <div className={styles.panelLoading}>
        <LoadingLine width="40%" />
        <LoadingLine width="70%" />
        <LoadingLine width="55%" />
      </div>
    )
  }
  return (
    <div className={styles.order}>
      <p className={styles.orderTitle}>
        Order {order.id} <StatusPill status={order.status} />
      </p>
      <p>
        {order.cafe}, {order.city}
      </p>
      <ul>
        {order.lines.map(line => (
          <li key={line.product}>
            {line.bags} × {line.product}
          </li>
        ))}
      </ul>
      <p className={styles.orderTotal}>{formatMoney(order.totalCents)}</p>
    </div>
  )
}

type ScreenProps = {
  badge: React.ReactNode
  sidebar: React.ReactNode
  main: React.ReactNode
}

export function CompareScreen({ badge, sidebar, main }: ScreenProps) {
  return (
    <div className={styles.screen}>
      <div className={styles.screenTop}>
        <span>Roastery admin</span>
        {badge}
      </div>
      <div className={styles.screenBody}>
        <aside>{sidebar}</aside>
        <div className={styles.screenMain}>{main}</div>
      </div>
    </div>
  )
}
