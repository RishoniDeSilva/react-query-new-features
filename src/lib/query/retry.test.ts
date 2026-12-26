import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/lib/api/ApiError'
import { wrongFieldRetry } from '@/app/errors/rules'
import { shouldRetry } from './retry'

describe('shouldRetry', () => {
  it.each([400, 401, 403, 404, 409, 422])('does not retry a %i', status => {
    expect(shouldRetry(0, new ApiError(status, 'no'))).toBe(false)
  })

  it.each([500, 502, 503])('retries a %i twice, then stops', status => {
    const error = new ApiError(status, 'down')
    expect([0, 1, 2].map(count => shouldRetry(count, error))).toEqual([true, true, false])
  })

  it('retries a network failure, which has no status', () => {
    expect(shouldRetry(0, new TypeError('Failed to fetch'))).toBe(true)
  })
})

// The same rules, run through a real QueryClient, counting what reaches "the network".
async function requestsSent(retry: (count: number, error: unknown) => boolean, status: number) {
  const queryFn = vi.fn(() => Promise.reject(new ApiError(status, 'failed')))
  const client = new QueryClient({
    defaultOptions: { queries: { retry, retryDelay: 0 } },
  })
  await client.prefetchQuery({ queryKey: ['order', status], queryFn })
  return queryFn.mock.calls.length
}

describe('retry rules in a QueryClient', () => {
  it('sends a 404 once with the fixed rule', async () => {
    expect(await requestsSent(shouldRetry, 404)).toBe(1)
  })

  it('sends a 503 three times with the fixed rule', async () => {
    expect(await requestsSent(shouldRetry, 503)).toBe(3)
  })

  it('sends a 404 three times when the rule reads the wrong field (the bug)', async () => {
    expect(await requestsSent(wrongFieldRetry, 404)).toBe(3)
  })
})
