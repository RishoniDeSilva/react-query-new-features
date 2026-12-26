'use client'

import { useRouter } from 'next/navigation'
import { useQuery } from '@tanstack/react-query'
import { StatusPill } from '@/components/StatusPill'
import { getErrorStatus } from '@/lib/api/ApiError'
import { formatMoney, formatPlacedAt } from '@/lib/format'
import { orderDetailQuery } from '@/lib/orders/queries'
import { NEXT_STATUSES, STATUS_LABEL } from '@/lib/orders/status'
import type { OrderStatus } from '@/lib/orders/types'
import { useChangeOrderStatus } from '@/lib/orders/useChangeOrderStatus'
import { takeOpenedFromList } from '../backToList'
import styles from './detail.module.css'

const ACTION_LABEL: Record<OrderStatus, string> = {
  new: 'Mark as new',
  roasting: 'Start roasting',
  packed: 'Mark as packed',
  shipped: 'Mark as shipped',
  delivered: 'Mark as delivered',
  cancelled: 'Cancel order',
}

export function OrderDetail({ id }: { id: number }) {
  const router = useRouter()
  const order = useQuery(orderDetailQuery(id))
  const change = useChangeOrderStatus()

  const back = () => (takeOpenedFromList() ? router.back() : router.push('/orders'))

  const backButton = (
    <button type="button" className={`button button-quiet ${styles.back}`} onClick={back}>
      Back to orders
    </button>
  )

  if (order.data === undefined && !order.isError) {
    return (
      <div className={styles.page} aria-busy>
        {backButton}
        <h1>Order {id}</h1>
        <div className={styles.card}>
          <span className="skeleton" />
          <span className="skeleton" />
          <span className="skeleton" />
        </div>
      </div>
    )
  }

  if (order.data === undefined) {
    const notFound = getErrorStatus(order.error) === 404
    return (
      <div className={styles.page}>
        {backButton}
        <h1>Order {id}</h1>
        <div className="notice" role="alert" data-testid="detail-error">
          <p>
            <strong>{notFound ? 'This order does not exist.' : 'Couldn’t load this order.'}</strong>{' '}
            {order.error?.message}
          </p>
          {!notFound && (
            <button
              type="button"
              className="button button-secondary"
              onClick={() => order.refetch()}
            >
              Try again
            </button>
          )}
        </div>
      </div>
    )
  }

  const data = order.data
  const nextStatuses = NEXT_STATUSES[data.status]
  // The status before the click, while a change is out or after it failed.
  const failedChange = change.isError ? change.variables : undefined

  return (
    <div className={styles.page}>
      {backButton}

      <div className={styles.heading}>
        <h1>Order {data.id}</h1>
        <span data-testid="detail-status">
          <StatusPill status={data.status} />
        </span>
      </div>
      <p className={styles.meta}>
        {data.cafe}, {data.city}. Placed {formatPlacedAt(data.placedAt)} UTC.
      </p>

      <div className={styles.grid}>
        <div className={styles.card}>
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Coffee</th>
                <th scope="col" className="numeric">Bags</th>
                <th scope="col" className="numeric">Per bag</th>
                <th scope="col" className="numeric">Line total</th>
              </tr>
            </thead>
            <tbody>
              {data.lines.map(line => (
                <tr key={line.product}>
                  <td>{line.product}</td>
                  <td className="numeric">{line.bags}</td>
                  <td className="numeric">{formatMoney(line.unitPriceCents)}</td>
                  <td className="numeric">{formatMoney(line.bags * line.unitPriceCents)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <td colSpan={3}>Total</td>
                <td className="numeric">{formatMoney(data.totalCents)}</td>
              </tr>
            </tfoot>
          </table>
        </div>

        <section className={styles.actions} aria-labelledby="change-status">
          <h2 id="change-status">Change status</h2>
          {nextStatuses.length === 0 ? (
            <p className={styles.hint}>
              {STATUS_LABEL[data.status]} is final. Nothing more to do.
            </p>
          ) : (
            <div className={styles.buttons}>
              {nextStatuses.map(status => (
                <button
                  key={status}
                  type="button"
                  className={`button ${status === 'cancelled' ? 'button-secondary' : ''}`}
                  disabled={change.isPending}
                  onClick={() => change.mutate({ id: data.id, status })}
                >
                  {ACTION_LABEL[status]}
                </button>
              ))}
            </div>
          )}

          <p className={styles.saving} aria-live="polite">
            {change.isPending && 'Saving. The new status is already on screen.'}
          </p>

          {failedChange && (
            <div className="notice" role="alert" data-testid="change-failed">
              <p>
                <strong>
                  Couldn’t change the status to {STATUS_LABEL[failedChange.status].toLowerCase()}.
                </strong>{' '}
                It is back to {STATUS_LABEL[data.status].toLowerCase()}. {change.error?.message}
              </p>
            </div>
          )}

          {order.isError && !failedChange && (
            <div className="notice" role="alert">
              <p>
                <strong>Couldn’t refresh this order.</strong> You’re seeing the last copy
                that loaded. {order.error.message}
              </p>
            </div>
          )}

          <p className={styles.hint}>
            The new status shows the moment you click, here and in the list. If the server
            says no, both go back. To see that, turn on “Break the server” in the network
            panel, then change the status.
          </p>
        </section>
      </div>
    </div>
  )
}
