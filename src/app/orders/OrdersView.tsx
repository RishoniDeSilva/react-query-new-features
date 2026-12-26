'use client'

import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query'
import { OrdersTable } from '@/components/OrdersTable'
import { formatClock } from '@/lib/format'
import { parseOrderFilters, toSearch } from '@/lib/orders/filters'
import { orderDetailQuery, orderListQuery, orderStatsQuery } from '@/lib/orders/queries'
import type { OrderFilters } from '@/lib/orders/types'
import { markOpenedFromList } from './backToList'
import { StatusFilter } from './StatusFilter'
import styles from './orders.module.css'

export function OrdersView() {
  const filters = parseOrderFilters(useSearchParams())
  const queryClient = useQueryClient()

  const list = useQuery({
    ...orderListQuery(filters),
    // Keep the last list on screen (dimmed) while the next one loads.
    placeholderData: keepPreviousData,
  })
  const stats = useQuery(orderStatsQuery())

  const pageCount = list.data?.pageCount ?? 1
  const hasNextPage = !list.isPlaceholderData && filters.page < pageCount

  useEffect(() => {
    if (!hasNextPage) return
    // Respects staleTime: does nothing if the next page is already fresh.
    void queryClient.prefetchQuery(
      orderListQuery({ status: filters.status, page: filters.page + 1 }),
    )
  }, [queryClient, hasNextPage, filters.status, filters.page])

  // Filters live in the URL. pushState updates it without a server round trip;
  // useSearchParams picks up the change and the query key follows.
  const show = (next: OrderFilters) =>
    window.history.pushState(null, '', `/orders${toSearch(next)}`)

  const refresh = () => {
    void list.refetch()
    void stats.refetch()
  }

  return (
    <div className={styles.main}>
      <div className={styles.toolbar}>
        <StatusFilter
          value={filters.status}
          stats={stats.data}
          onChange={status => show({ status, page: 1 })}
        />
        <button
          type="button"
          className="button button-secondary"
          onClick={refresh}
          disabled={list.isFetching}
        >
          {list.isFetching ? 'Refreshing…' : 'Refresh'}
        </button>
      </div>

      {list.isError && list.data && (
        <div className="notice" role="alert" data-testid="refresh-failed">
          <p>
            <strong>Couldn’t refresh the orders.</strong> You’re looking at the list from{' '}
            {formatClock(list.dataUpdatedAt)}. {list.error.message}
          </p>
          <button type="button" className="button button-secondary" onClick={refresh}>
            Try again
          </button>
        </div>
      )}

      {list.isError && !list.data ? (
        <div className="notice" role="alert" data-testid="load-failed">
          <p>
            <strong>Couldn’t load the orders.</strong> {list.error.message}
          </p>
          <button type="button" className="button button-secondary" onClick={refresh}>
            Try again
          </button>
        </div>
      ) : (
        <div
          className={styles.tableWrap}
          onClick={event => {
            if ((event.target as HTMLElement).closest('a')) markOpenedFromList()
          }}
        >
          <OrdersTable
            orders={list.data?.orders}
            placeholder={list.isPlaceholderData}
            href={id => `/orders/${id}`}
            onIntent={id => void queryClient.prefetchQuery(orderDetailQuery(id))}
          />
        </div>
      )}

      {list.data && (
        <nav className={styles.pager} aria-label="Pages">
          <button
            type="button"
            className="button button-secondary"
            disabled={filters.page <= 1}
            onClick={() => show({ ...filters, page: filters.page - 1 })}
          >
            Previous
          </button>
          <p>
            Page {filters.page} of {pageCount}
          </p>
          <button
            type="button"
            className="button button-secondary"
            disabled={!hasNextPage}
            onClick={() => show({ ...filters, page: filters.page + 1 })}
          >
            Next
          </button>
        </nav>
      )}
    </div>
  )
}
