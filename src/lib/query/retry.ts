import { getErrorStatus } from '@/lib/api/ApiError'

export const MAX_RETRIES = 2

/**
 * Retry only what can get better on its own: network failures and 5xx.
 * A 404, 403 or 422 gives the same answer every time, so retrying it only
 * delays the error the user needs to see. (408 and 429 can pass; this API
 * never sends them, so they get no special case here.)
 */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  const status = getErrorStatus(error)
  if (status !== undefined && status < 500) return false
  return failureCount < MAX_RETRIES
}
