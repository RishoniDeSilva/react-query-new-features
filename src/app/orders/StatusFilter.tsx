import { STATUS_LABEL } from '@/lib/orders/status'
import { ORDER_STATUSES, type OrderFilters, type OrderStats } from '@/lib/orders/types'
import styles from './orders.module.css'

type Props = {
  value: OrderFilters['status']
  /** Undefined while loading or after a failure: then no count is shown, never a 0. */
  stats: OrderStats | undefined
  onChange: (status: OrderFilters['status']) => void
}

export function StatusFilter({ value, stats, onChange }: Props) {
  const options = [
    { status: 'all' as const, label: 'All', count: stats?.total },
    ...ORDER_STATUSES.map(status => ({
      status,
      label: STATUS_LABEL[status],
      count: stats?.counts[status],
    })),
  ]

  return (
    <div className={styles.filters} role="group" aria-label="Filter by status">
      {options.map(option => (
        <button
          key={option.status}
          type="button"
          className={styles.filter}
          aria-pressed={value === option.status}
          onClick={() => onChange(option.status)}
        >
          {option.label}
          {option.count !== undefined && <span className={styles.count}>{option.count}</span>}
        </button>
      ))}
    </div>
  )
}
