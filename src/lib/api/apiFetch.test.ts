import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from './ApiError'
import { apiFetch } from './apiFetch'
import { networkLog } from './networkLog'

const lastEntry = () => networkLog.snapshot().at(-1)

afterEach(() => {
  vi.unstubAllGlobals()
  networkLog.clear()
})

describe('apiFetch', () => {
  it('returns the JSON body of a 2xx and logs it', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Response.json({ id: 1 })))

    await expect(apiFetch('/api/orders/1', { client: 'test' })).resolves.toEqual({ id: 1 })
    expect(lastEntry()).toMatchObject({ path: '/api/orders/1', client: 'test', outcome: 'ok', status: 200 })
  })

  it('throws an ApiError with the status and the server message', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ message: 'There is no order 9.' }, { status: 404 })),
    )

    const error = await apiFetch('/api/orders/9').catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 404, message: 'There is no order 9.' })
    expect(lastEntry()).toMatchObject({ outcome: 'failed', status: 404 })
  })

  it('logs an aborted request as cancelled, not failed', async () => {
    const controller = new AbortController()
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        controller.abort()
        throw new DOMException('Aborted', 'AbortError')
      }),
    )

    await expect(apiFetch('/api/stats', { signal: controller.signal })).rejects.toThrow()
    expect(lastEntry()).toMatchObject({ outcome: 'cancelled' })
  })
})
