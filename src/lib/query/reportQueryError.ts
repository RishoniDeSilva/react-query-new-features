import type { Query } from '@tanstack/react-query'
import { getErrorStatus } from '@/lib/api/ApiError'

/**
 * One place for every failed query, after its retries. In a real app this is
 * where the error tracker is called; here it writes to the console.
 */
export function reportQueryError(error: Error, query: Query<unknown, unknown, unknown>) {
  if (typeof window === 'undefined') return
  console.warn('[query failed]', {
    key: query.queryKey,
    status: getErrorStatus(error) ?? 'network',
    message: error.message,
    // A failed background refresh still has data on screen; a failed first load has none.
    hadData: query.state.data !== undefined,
  })
}
