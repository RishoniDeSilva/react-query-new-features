import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { orderKeys } from './queries'
import type { Order, OrderPage } from './types'
import { useChangeOrderStatus } from './useChangeOrderStatus'

const order: Order = {
  id: 1042,
  cafe: 'Corner Cup',
  city: 'Leeds',
  status: 'packed',
  placedAt: '2026-11-29T05:00:00.000Z',
  lines: [{ product: 'House espresso, 1 kg', bags: 4, unitPriceCents: 1900 }],
  totalCents: 7600,
}

const listKey = orderKeys.list({ status: 'all', page: 1 })
const page: OrderPage = {
  orders: [{ ...order, lines: undefined, bagCount: 4 } as never],
  page: 1,
  pageCount: 1,
  total: 1,
}

function setup() {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  client.setQueryData(orderKeys.detail(order.id), order)
  client.setQueryData(listKey, page)
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )
  const { result } = renderHook(() => useChangeOrderStatus(), { wrapper })
  const status = () => ({
    detail: client.getQueryData<Order>(orderKeys.detail(order.id))?.status,
    list: client.getQueryData<OrderPage>(listKey)?.orders[0].status,
  })
  return { result, status }
}

/**
 * The PATCH waits until the test answers it. The refetches that follow a
 * mutation get `onRefetch()`.
 */
function controlledFetch(onRefetch: () => Response) {
  let answer!: (response: Response) => void
  const fetch = vi.fn(
    (_input: RequestInfo | URL, init?: RequestInit) =>
      new Promise<Response>(resolve => {
        if (init?.method === 'PATCH') answer = resolve
        else resolve(onRefetch())
      }),
  )
  vi.stubGlobal('fetch', fetch)
  return { answer: (response: Response) => answer(response) }
}

afterEach(() => vi.unstubAllGlobals())

describe('useChangeOrderStatus', () => {
  it('shows the new status everywhere before the server answers', async () => {
    const server = controlledFetch(() => Response.json({ ...order, status: 'shipped' }))
    const { result, status } = setup()

    act(() => result.current.mutate({ id: order.id, status: 'shipped' }))

    await waitFor(() => expect(status()).toEqual({ detail: 'shipped', list: 'shipped' }))
    expect(result.current.isPending).toBe(true)

    server.answer(Response.json({ ...order, status: 'shipped' }))
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
  })

  it('puts every copy back when the server refuses', async () => {
    // The refetch after the failure fails too, so only the rollback can restore "packed".
    const server = controlledFetch(() => Response.json({ message: 'Down.' }, { status: 503 }))
    const { result, status } = setup()

    act(() => result.current.mutate({ id: order.id, status: 'shipped' }))
    await waitFor(() => expect(status().detail).toBe('shipped'))

    server.answer(Response.json({ message: 'Server error.' }, { status: 500 }))

    await waitFor(() => expect(result.current.isError).toBe(true))
    expect(status()).toEqual({ detail: 'packed', list: 'packed' })
    expect(result.current.error).toMatchObject({ status: 500 })
  })
})
