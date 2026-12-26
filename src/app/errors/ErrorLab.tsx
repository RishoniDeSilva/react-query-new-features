'use client'

import { useState } from 'react'
import { RuleColumn, type LabScenario } from './RuleColumn'
import { RULES } from './rules'
import styles from './errors.module.css'

const makeClients = () => RULES.map(rule => rule.makeClient())

export function ErrorLab() {
  const [scenario, setScenario] = useState<LabScenario | null>(null)
  // New clients per run, so nothing is answered from an earlier run's cache.
  const [clients, setClients] = useState(makeClients)

  const start = (kind: LabScenario['kind']) => {
    setClients(makeClients())
    setScenario(current => ({
      id: (current?.id ?? 0) + 1,
      kind,
      startedAt: performance.now(),
      startedAtEpoch: Date.now(),
    }))
  }

  return (
    <div className={styles.lab}>
      <div className={styles.actions}>
        <button
          type="button"
          className="button"
          data-testid="lab-404"
          onClick={() => start('404')}
        >
          Ask for an order that does not exist (404)
        </button>
        <button
          type="button"
          className="button button-secondary"
          data-testid="lab-500"
          onClick={() => start('500')}
        >
          Ask while the server fails (500)
        </button>
      </div>
      <div className={styles.columns}>
        {RULES.map((rule, index) => (
          <RuleColumn
            key={rule.key}
            rule={rule.key}
            title={rule.title}
            summary={rule.summary}
            code={rule.code}
            client={clients[index]}
            scenario={scenario}
          />
        ))}
      </div>
    </div>
  )
}
