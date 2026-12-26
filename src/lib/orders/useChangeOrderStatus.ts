import { useMutation, useQueryClient } from '@tanstack/react-query'
import { patchOrderStatus } from '@/lib/api/orders'
import { orderKeys } from './queries'
import type { Order, OrderPage, OrderStatus } from './types'

type Variables = { id: number; status: OrderStatus }

/**
 * Shows the new status at once, everywhere the order is on screen. If the
 * server says no, every copy goes back to what it was before the click.
 */
export function useChangeOrderStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, status }: Variables) => patchOrderStatus(id, status),

    onMutate: async ({ id, status }) => {
      // A refetch that lands after this point would overwrite the optimistic value.
      await queryClient.cancelQueries({ queryKey: orderKeys.all })

      const previousDetail = queryClient.getQueryData<Order>(orderKeys.detail(id))
      const previousLists = queryClient.getQueriesData<OrderPage>({
        queryKey: orderKeys.lists(),
      })

      queryClient.setQueryData<Order>(orderKeys.detail(id), order =>
        order ? { ...order, status } : order,
      )
      queryClient.setQueriesData<OrderPage>({ queryKey: orderKeys.lists() }, page =>
        page
          ? {
              ...page,
              orders: page.orders.map(o => (o.id === id ? { ...o, status } : o)),
            }
          : page,
      )

      return { previousDetail, previousLists }
    },

    onError: (_error, { id }, snapshot) => {
      if (!snapshot) return
      queryClient.setQueryData(orderKeys.detail(id), snapshot.previousDetail)
      for (const [key, page] of snapshot.previousLists) {
        queryClient.setQueryData(key, page)
      }
    },

    // Success or not, ask the server for the truth: lists can change shape
    // (a filtered list loses the order) and the stats change too.
    // Not returned: a returned promise keeps the mutation pending until every
    // refetch settles, and with retries on a failing server that held back
    // the error message by about 5 seconds.
    onSettled: () => {
      void queryClient.invalidateQueries({ queryKey: orderKeys.all })
    },
  })
}
