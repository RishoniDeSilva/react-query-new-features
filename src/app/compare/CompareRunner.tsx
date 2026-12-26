'use client'

import { useEffect, useState, useSyncExternalStore } from 'react'
import { type NetworkEntry } from '@/lib/api/networkLog'
import { useNetworkLog } from '@/lib/api/useNetworkLog'
import { createLoadingMeter, MeterContext, type LoadingMeter } from './loadingMeter'
import { PlainColumn } from './PlainColumn'
import { QueryColumn } from './QueryColumn'
import { COMPARE_ORDER_ID, STEPS, type CompareView } from './steps'
import styles from './compare.module.css'

const DWELL_MS = 900

type Run = {
  id: number
  startedAt: number
  plain: LoadingMeter
  query: LoadingMeter
}

const newRun = (id: number): Run => ({
  id,
  startedAt: typeof performance === 'undefined' ? 0 : performance.now(),
  plain: createLoadingMeter(),
  query: createLoadingMeter(),
})

function useMeter(meter: LoadingMeter) {
  return useSyncExternalStore(meter.subscribe, meter.snapshot, meter.snapshot)
}

function requestsFor(entries: NetworkEntry[], client: string, since: number) {
  return entries.filter(entry => entry.client === client && entry.startedAt >= since)
}

export function CompareRunner() {
  const [run, setRun] = useState(() => newRun(1))
  const [view, setView] = useState<CompareView>('list')
  const [step, setStep] = useState<number | null>(null)
  const [done, setDone] = useState(false)

  const entries = useNetworkLog()
  const plainMeter = useMeter(run.plain)
  const queryMeter = useMeter(run.query)
  const plainRequests = requestsFor(entries, 'plain', run.startedAt)
  const queryRequests = requestsFor(entries, 'react-query', run.startedAt)

  const idle =
    plainMeter.active === 0 &&
    queryMeter.active === 0 &&
    ![...plainRequests, ...queryRequests].some(entry => entry.outcome === 'pending')

  // Move to the next step once both columns have settled and had a moment on screen.
  useEffect(() => {
    if (step === null || !idle) return
    const timer = setTimeout(() => {
      const next = step + 1
      if (next < STEPS.length) {
        setStep(next)
        setView(STEPS[next].view)
      } else {
        setStep(null)
        setDone(true)
      }
    }, DWELL_MS)
    return () => clearTimeout(timer)
  }, [step, idle])

  const startOver = (andRun: boolean) => {
    setRun(current => newRun(current.id + 1))
    setView('list')
    setDone(false)
    setStep(andRun ? 0 : null)
  }

  const columns = [
    {
      key: 'plain',
      title: 'useEffect + fetch',
      meter: run.plain,
      snapshot: plainMeter,
      requests: plainRequests.length,
      body: <PlainColumn view={view} orderId={COMPARE_ORDER_ID} />,
    },
    {
      key: 'react-query',
      title: 'React Query',
      meter: run.query,
      snapshot: queryMeter,
      requests: queryRequests.length,
      body: <QueryColumn view={view} orderId={COMPARE_ORDER_ID} />,
    },
  ]

  return (
    <div className={styles.runner}>
      <div className={styles.controls}>
        <button
          type="button"
          className="button"
          data-testid="run-scenario"
          disabled={step !== null}
          onClick={() => startOver(true)}
        >
          {step !== null ? 'Running…' : 'Run the scenario'}
        </button>
        <div className={styles.views} role="group" aria-label="Show in both columns">
          <button
            type="button"
            className={styles.view}
            aria-pressed={view === 'list'}
            disabled={step !== null}
            onClick={() => setView('list')}
          >
            Orders list
          </button>
          <button
            type="button"
            className={styles.view}
            aria-pressed={view === 'order'}
            disabled={step !== null}
            onClick={() => setView('order')}
          >
            Order {COMPARE_ORDER_ID}
          </button>
        </div>
        <button
          type="button"
          className="button button-quiet"
          disabled={step !== null}
          onClick={() => startOver(false)}
        >
          Start over
        </button>
      </div>

      <ol className={styles.steps} aria-label="Scenario steps">
        {STEPS.map((item, index) => (
          <li
            key={item.label}
            aria-current={step === index ? 'step' : undefined}
            data-done={done || (step !== null && index < step)}
          >
            {item.label}
          </li>
        ))}
      </ol>

      <div className={styles.columns}>
        {columns.map(column => (
          <section key={column.key} className={styles.column} aria-label={column.title}>
            <header className={styles.columnHead}>
              <h2>{column.title}</h2>
              <dl className={styles.metrics}>
                <div>
                  <dt>Requests</dt>
                  <dd data-testid={`${column.key}-requests`}>{column.requests}</dd>
                </div>
                <div>
                  <dt>Loading states shown</dt>
                  <dd data-testid={`${column.key}-loading-shown`}>{column.snapshot.shown}</dd>
                </div>
                <div>
                  <dt>Time spent loading</dt>
                  <dd data-testid={`${column.key}-loading-ms`} data-ms={Math.round(column.snapshot.totalMs)}>
                    {(column.snapshot.totalMs / 1000).toFixed(1)} s
                  </dd>
                </div>
              </dl>
            </header>
            <MeterContext.Provider value={column.meter}>
              {/* A new key per run remounts the column: empty state, empty cache. */}
              <div key={run.id}>{column.body}</div>
            </MeterContext.Provider>
          </section>
        ))}
      </div>

      {done && (
        <p className={styles.summary} data-testid="scenario-done" role="status">
          Same five steps, same screen. The hand-written version sent {plainRequests.length}{' '}
          requests and showed a loading state for {(plainMeter.totalMs / 1000).toFixed(1)} s.
          React Query sent {queryRequests.length} and showed one for{' '}
          {(queryMeter.totalMs / 1000).toFixed(1)} s.
        </p>
      )}
    </div>
  )
}
