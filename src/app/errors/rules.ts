import { QueryClient } from '@tanstack/react-query'
import { shouldRetry } from '@/lib/query/retry'

export type RuleKey = 'default' | 'wrong-field' | 'fixed'

/**
 * Meant to skip 4xx, but it reads `error.response.status`. ApiError keeps the
 * status on `error.status`, so `status` is always undefined and every error
 * is retried. The shape of a real bug: nothing fails, it just retries.
 */
export function wrongFieldRetry(failureCount: number, error: unknown): boolean {
  const status = (error as { response?: { status?: number } }).response?.status
  if (status !== undefined && status < 500) return false
  return failureCount < 2
}

export const RULES: Array<{
  key: RuleKey
  title: string
  summary: string
  code: string
  makeClient: () => QueryClient
}> = [
  {
    key: 'default',
    title: 'Library default',
    summary: 'Every error is retried 3 times, waiting 1, 2 and 4 seconds in between.',
    code: `new QueryClient()
// retry: 3 for every error`,
    makeClient: () => new QueryClient(),
  },
  {
    key: 'wrong-field',
    title: 'A rule that reads the wrong field',
    summary:
      'Written to skip 4xx, but it looks for the status in a field the error does not have. The check never matches, so a 404 is still retried. I found and fixed this bug in a production app.',
    code: `retry: (count, error) => {
  const status = error.response?.status
  if (status !== undefined && status < 500)
    return false
  return count < 2
}`,
    makeClient: () => new QueryClient({ defaultOptions: { queries: { retry: wrongFieldRetry } } }),
  },
  {
    key: 'fixed',
    title: 'The fixed rule',
    summary:
      'Reads the status where the fetch layer puts it, through one helper with tests. A 4xx is not retried. A 5xx or a network failure is retried twice.',
    code: `retry: (count, error) => {
  const status = getErrorStatus(error)
  if (status !== undefined && status < 500)
    return false
  return count < 2
}`,
    makeClient: () => new QueryClient({ defaultOptions: { queries: { retry: shouldRetry } } }),
  },
]
