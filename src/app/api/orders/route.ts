import { parseOrderFilters } from '@/lib/orders/filters'
import { withNetwork } from '@/server/respond'
import { listOrders } from '@/server/store'

export const GET = withNetwork(request => {
  const filters = parseOrderFilters(new URL(request.url).searchParams)
  return Response.json(listOrders(filters))
})
