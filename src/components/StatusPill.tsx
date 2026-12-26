import { STATUS_LABEL } from '@/lib/orders/status'
import type { OrderStatus } from '@/lib/orders/types'

export function StatusPill({ status }: { status: OrderStatus }) {
  return (
    <span className="status" data-status={status}>
      {STATUS_LABEL[status]}
    </span>
  )
}
