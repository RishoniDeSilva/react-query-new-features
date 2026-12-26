import { ORDER_STATUSES, type OrderStatus } from '@/lib/orders/types'
import { errorResponse, withNetwork } from '@/server/respond'
import { changeStatus, getOrder } from '@/server/store'

type Context = { params: Promise<{ id: string }> }

export const GET = withNetwork(async (_request: Request, { params }: Context) => {
  const id = Number((await params).id)
  const order = getOrder(id)
  return order
    ? Response.json(order)
    : errorResponse(404, `There is no order ${id}.`)
})

export const PATCH = withNetwork(async (request: Request, { params }: Context) => {
  const id = Number((await params).id)
  const body = (await request.json().catch(() => ({}))) as { status?: string }

  if (!ORDER_STATUSES.includes(body.status as OrderStatus)) {
    return errorResponse(422, 'Send a known status.')
  }

  const result = changeStatus(id, body.status as OrderStatus)
  if (result.ok) return Response.json(result.order)
  return result.reason === 'not-found'
    ? errorResponse(404, `There is no order ${id}.`)
    : errorResponse(409, `Order ${id} cannot move to "${body.status}" from its current status.`)
})
