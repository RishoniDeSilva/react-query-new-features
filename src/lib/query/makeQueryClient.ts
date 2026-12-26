import { isServer, QueryCache, QueryClient } from '@tanstack/react-query'
import { shouldRetry } from './retry'
import { reportQueryError } from './reportQueryError'

export const STALE_TIME_MS = 30_000

export function makeQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({ onError: reportQueryError }),
    defaultOptions: {
      queries: {
        // Data younger than this is served from the cache with no request.
        // Above 0 also stops the browser refetching what the server just sent.
        staleTime: STALE_TIME_MS,
        // A server render should not wait on retries: the browser retries instead.
        retry: isServer ? false : shouldRetry,
      },
      mutations: {
        // Writes are retried per mutation, only where repeating one is safe.
        retry: false,
      },
    },
  })
}

let browserQueryClient: QueryClient | undefined

/** A new client per server request; one shared client in the browser. */
export function getQueryClient() {
  if (isServer) return makeQueryClient()
  return (browserQueryClient ??= makeQueryClient())
}
