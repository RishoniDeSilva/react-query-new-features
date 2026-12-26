import { dehydrate, HydrationBoundary } from '@tanstack/react-query'
import { parseOrderFilters } from '@/lib/orders/filters'
import { orderListQuery, orderStatsQuery } from '@/lib/orders/queries'
import { makeQueryClient } from '@/lib/query/makeQueryClient'
import { loadOrders, loadStats } from '@/server/orders'
import { HowThisPageLoads } from './HowThisPageLoads'
import { OrdersView } from './OrdersView'
import styles from './orders.module.css'

export default async function OrdersPage({ searchParams }: PageProps<'/orders'>) {
  const filters = parseOrderFilters(await searchParams)
  const queryClient = makeQueryClient()

  // Same keys as the browser uses, so the browser finds this data in its cache
  // and sends no request. Only the fetcher differs: the server reads the data
  // directly. A failed prefetch is not sent down; the browser asks again.
  await Promise.all([
    queryClient.prefetchQuery({
      ...orderListQuery(filters),
      queryFn: () => loadOrders(filters),
    }),
    queryClient.prefetchQuery({ ...orderStatsQuery(), queryFn: loadStats }),
  ])

  return (
    <>
      <div className="page-intro">
        <h1>Orders</h1>
        <p>
          Wholesale orders from cafés. The first screen comes with its data from the
          server. Filters, pages and order details are fetched in the browser and kept
          in the cache.
        </p>
      </div>
      <div className={styles.layout}>
        <HydrationBoundary state={dehydrate(queryClient)}>
          <OrdersView />
        </HydrationBoundary>
        <HowThisPageLoads />
      </div>
    </>
  )
}
