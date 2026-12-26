'use client'

import { fetchOrder, fetchOrders, fetchStats } from '@/lib/api/orders'
import {
  CompareScreen,
  OpenOrdersBadge,
  OrderListPanel,
  OrderPanel,
  StatusCounts,
} from './CompareScreen'
import type { CompareView } from './steps'
import { usePlainFetch } from './usePlainFetch'

const client = 'plain'

// Each widget fetches what it needs, the way most code without a cache library does.

function Badge() {
  const stats = usePlainFetch('stats', signal => fetchStats({ signal, client }))
  return <OpenOrdersBadge stats={stats.data} />
}

function Sidebar() {
  const stats = usePlainFetch('stats', signal => fetchStats({ signal, client }))
  return <StatusCounts stats={stats.data} />
}

function List() {
  const page = usePlainFetch('orders', signal =>
    fetchOrders({ status: 'all', page: 1 }, { signal, client }),
  )
  return <OrderListPanel page={page.data} />
}

function Detail({ id }: { id: number }) {
  const order = usePlainFetch(`order-${id}`, signal => fetchOrder(id, { signal, client }))
  return <OrderPanel order={order.data} />
}

export function PlainColumn({ view, orderId }: { view: CompareView; orderId: number }) {
  return (
    <CompareScreen
      badge={<Badge />}
      sidebar={<Sidebar />}
      main={view === 'list' ? <List /> : <Detail id={orderId} />}
    />
  )
}
