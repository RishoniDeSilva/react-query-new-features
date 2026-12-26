import { useEffect, useEffectEvent, useState } from 'react'

type Result<T> = { key: string; data?: T; error?: Error }

/**
 * A careful hand-written fetch hook: it cancels on unmount and ignores answers
 * for an old key. What it cannot do is share: every caller fetches its own copy,
 * and every mount starts from nothing.
 */
export function usePlainFetch<T>(key: string, load: (signal: AbortSignal) => Promise<T>) {
  const [result, setResult] = useState<Result<T> | null>(null)
  const run = useEffectEvent(load)

  useEffect(() => {
    const controller = new AbortController()
    run(controller.signal).then(
      data => setResult({ key, data }),
      (error: Error) => {
        if (!controller.signal.aborted) setResult({ key, error })
      },
    )
    return () => controller.abort()
  }, [key])

  const current = result?.key === key ? result : undefined
  return { data: current?.data, error: current?.error, loading: !current }
}
