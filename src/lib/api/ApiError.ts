/**
 * Thrown for every non-2xx response. The status lives on `error.status`, and
 * the retry rule reads it from exactly there (see `lib/query/retry.ts`).
 */
export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/** The HTTP status of a failed request, or `undefined` for a network failure. */
export function getErrorStatus(error: unknown): number | undefined {
  return error instanceof ApiError ? error.status : undefined
}
