import { ApiError } from './ApiError'
import { networkLog } from './networkLog'

export type RequestOptions = {
  method?: 'GET' | 'PATCH'
  body?: unknown
  signal?: AbortSignal
  /** Tags the request in the network panel; also sent as `x-demo-client`. */
  client?: string
  headers?: Record<string, string>
}

async function readMessage(response: Response): Promise<string> {
  const body = (await response.json().catch(() => null)) as { message?: string } | null
  return body?.message ?? `Request failed with ${response.status}.`
}

/** The one place the browser talks to the API. Throws `ApiError` for any non-2xx. */
export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, signal, client = 'app', headers } = options
  const logId = networkLog.start(method, path, client)

  let response: Response
  try {
    response = await fetch(path, {
      method,
      signal,
      // React Query is the cache. Skipping the HTTP cache also stops Chrome
      // holding back a request for the same URL until an earlier one finishes.
      cache: 'no-store',
      headers: {
        'x-demo-client': client,
        ...(body === undefined ? {} : { 'content-type': 'application/json' }),
        ...headers,
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (error) {
    networkLog.finish(logId, { outcome: signal?.aborted ? 'cancelled' : 'failed' })
    throw error
  }

  if (!response.ok) {
    networkLog.finish(logId, { outcome: 'failed', status: response.status })
    throw new ApiError(response.status, await readMessage(response))
  }

  networkLog.finish(logId, { outcome: 'ok', status: response.status })
  return (await response.json()) as T
}
