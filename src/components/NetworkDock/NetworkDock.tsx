'use client'

import { useEffect, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { networkLog, type NetworkEntry } from '@/lib/api/networkLog'
import { useNetworkLog } from '@/lib/api/useNetworkLog'
import { ServerControls } from './ServerControls'
import styles from './NetworkDock.module.css'

const VISIBLE_ROWS = 40
const BAR_SCALE_MS = 3000

function useNow(active: boolean) {
  const [now, setNow] = useState(0)
  useEffect(() => {
    if (!active) return
    const timer = setInterval(() => setNow(performance.now()), 100)
    return () => clearInterval(timer)
  }, [active])
  return now
}

function duration(entry: NetworkEntry, now: number) {
  return Math.max(0, (entry.endedAt ?? now) - entry.startedAt)
}

function outcomeText(entry: NetworkEntry) {
  if (entry.outcome === 'pending') return 'waiting'
  if (entry.outcome === 'cancelled') return 'cancelled'
  return entry.status ? String(entry.status) : 'no response'
}

export function NetworkDock() {
  const entries = useNetworkLog()
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(true)

  const pending = entries.filter(e => e.outcome === 'pending').length
  const failed = entries.filter(e => e.outcome === 'failed').length
  const now = useNow(pending > 0)
  const rows = entries.slice(-VISIBLE_ROWS).reverse()

  return (
    <section className={styles.dock} aria-label="Network panel" data-open={open}>
      <div className={styles.bar}>
        <button
          type="button"
          className={styles.toggle}
          aria-expanded={open}
          onClick={() => setOpen(value => !value)}
        >
          Network
        </button>
        <p className={styles.counts}>
          <span data-testid="dock-total">
            {entries.length} {entries.length === 1 ? 'request' : 'requests'}
          </span>
          <span className={styles.inFlight}>{pending} in flight</span>
          <span className={styles.failed}>{failed} failed</span>
        </p>
        <ServerControls
          onReset={() => {
            networkLog.clear()
            void queryClient.invalidateQueries()
          }}
        />
        <button type="button" className="button button-quiet" onClick={networkLog.clear}>
          Clear log
        </button>
      </div>

      {open && (
        <ol className={styles.rows}>
          {rows.length === 0 && (
            <li className={styles.empty}>
              Requests the browser sends to the API show up here.
            </li>
          )}
          {rows.map(entry => {
            const ms = duration(entry, now)
            return (
              <li key={entry.id} className={styles.row} data-outcome={entry.outcome}>
                <span className={styles.method}>{entry.method}</span>
                <code className={styles.path}>{entry.path}</code>
                <span className={styles.client}>
                  {entry.client === 'app' ? '' : entry.client}
                </span>
                <span className={styles.status}>{outcomeText(entry)}</span>
                <span className={styles.ms}>{Math.round(ms)} ms</span>
                <span className={styles.track} aria-hidden>
                  <span
                    className={styles.fill}
                    style={{ width: `${Math.min(100, (ms / BAR_SCALE_MS) * 100)}%` }}
                  />
                </span>
              </li>
            )
          })}
        </ol>
      )}
    </section>
  )
}
