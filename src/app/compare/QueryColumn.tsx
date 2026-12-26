'use client'

import { useState } from 'react'
import { QueryClientProvider, useQuery } from '@tanstack/react-query'
import { orderDetailQuery, orderListQuery, orderStatsQuery } from '@/lib/orders/queries'
import { makeQueryClient } from '@/lib/query/makeQueryClient'
import {
  CompareScreen,
  OpenOrdersBadge,
  OrderListPanel,
  OrderPanel,
  StatusCounts,
} from './CompareScreen'
import type { CompareView } from './steps'

const client = 'react-query'

// The same widgets, each still asking for exactly what it needs. Two of them
// ask for the stats: React Query sends one request and gives both the answer.

function Badge() {
  const stats = useQuery(orderStatsQuery(client))
  return <OpenOrdersBadge stats={stats.data} />
}

function Sidebar() {
  const stats = useQuery(orderStatsQuery(client))
  return <StatusCounts stats={stats.data} />
}

function List() {
  const page = useQuery(orderListQuery({ status: 'all', page: 1 }, client))
  return <OrderListPanel page={page.data} />
}

function Detail({ id }: { id: number }) {
  const order = useQuery(orderDetailQuery(id, client))
  return <OrderPanel order={order.data} />
}

export function QueryColumn({ view, orderId }: { view: CompareView; orderId: number }) {
  // Its own client, so every run starts with an empty cache.
  const [queryClient] = useState(makeQueryClient)

  return (
    <QueryClientProvider client={queryClient}>
      <CompareScreen
        badge={<Badge />}
        sidebar={<Sidebar />}
        main={view === 'list' ? <List /> : <Detail id={orderId} />}
      />
    </QueryClientProvider>
  )
}
