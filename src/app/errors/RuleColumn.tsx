'use client'

import { QueryClientProvider, useQuery, type QueryClient } from '@tanstack/react-query'
import { fetchOrder } from '@/lib/api/orders'
import { useNetworkLog } from '@/lib/api/useNetworkLog'
import type { RuleKey } from './rules'
import styles from './errors.module.css'

export type LabScenario = {
  id: number
  kind: '404' | '500'
  /** performance.now(), to match the network log. */
  startedAt: number
  /** Date.now(), to match React Query's errorUpdatedAt. */
  startedAtEpoch: number
}

const MISSING_ORDER_ID = 9999
const EXISTING_ORDER_ID = 1046

function Attempts({ rule, scenario }: { rule: RuleKey; scenario: LabScenario }) {
  const client = `lab-${rule}`
  const query = useQuery({
    queryKey: ['lab', scenario.id],
    queryFn: ({ signal }) =>
      scenario.kind === '404'
        ? fetchOrder(MISSING_ORDER_ID, { signal, client })
        : fetchOrder(EXISTING_ORDER_ID, {
            signal,
            client,
            headers: { 'x-simulate-status': '500' },
          }),
  })

  const shownAfterMs = query.isError ? query.errorUpdatedAt - scenario.startedAtEpoch : null

  const attempts = useNetworkLog().filter(
    entry => entry.client === client && entry.startedAt >= scenario.startedAt,
  )

  return (
    <div className={styles.result}>
      <ol className={styles.dots} aria-label="Attempts">
        {attempts.map(entry => (
          <li key={entry.id} data-outcome={entry.outcome}>
            <span className={styles.srOnly}>
              {entry.outcome === 'pending' ? 'waiting' : (entry.status ?? 'failed')}
            </span>
          </li>
        ))}
      </ol>
      <dl className={styles.numbers}>
        <div>
          <dt>Requests sent</dt>
          <dd data-testid={`${rule}-attempts`}>{attempts.length}</dd>
        </div>
        <div>
          <dt>Error shown after</dt>
          <dd data-testid={`${rule}-shown-after`} data-ms={shownAfterMs ?? ''}>
            {shownAfterMs === null ? 'waiting…' : `${(shownAfterMs / 1000).toFixed(1)} s`}
          </dd>
        </div>
      </dl>
      {query.isError && (
        <p className={styles.message} role="status">
          The user sees: “{query.error.message}”
        </p>
      )}
      {query.isFetching && query.failureCount > 0 && (
        <p className={styles.retrying}>
          Failed {query.failureCount} {query.failureCount === 1 ? 'time' : 'times'}. Trying again…
        </p>
      )}
    </div>
  )
}

type Props = {
  rule: RuleKey
  title: string
  summary: string
  code: string
  client: QueryClient
  scenario: LabScenario | null
}

export function RuleColumn({ rule, title, summary, code, client, scenario }: Props) {
  return (
    <section className={styles.column} aria-label={title}>
      <h2>{title}</h2>
      <p className={styles.summary}>{summary}</p>
      <pre className={styles.code}>
        <code>{code}</code>
      </pre>
      <QueryClientProvider client={client}>
        {scenario ? (
          <Attempts key={scenario.id} rule={rule} scenario={scenario} />
        ) : (
          <p className={styles.idle}>Pick a request above.</p>
        )}
      </QueryClientProvider>
    </section>
  )
}
