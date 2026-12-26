'use client'

import { useEffect, useState } from 'react'
import type { ServerSettings } from '@/server/network'
import styles from './NetworkDock.module.css'

const LATENCIES = [
  { ms: 100, label: 'Fast (100 ms)' },
  { ms: 600, label: 'Normal (600 ms)' },
  { ms: 2000, label: 'Slow (2 s)' },
]

// Plain fetch on purpose: these are demo controls, not app data, so they stay
// out of the cache and out of the network panel.
async function save(patch: Partial<ServerSettings>): Promise<ServerSettings> {
  const response = await fetch('/api/dev/settings', {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(patch),
  })
  return response.json()
}

export function ServerControls({ onReset }: { onReset: () => void }) {
  const [settings, setSettings] = useState<ServerSettings | null>(null)

  useEffect(() => {
    fetch('/api/dev/settings')
      .then(response => response.json())
      .then(setSettings)
      .catch(() => setSettings(null))
  }, [])

  if (!settings) return <div className={styles.controls} />

  // Show the change at once; the server's answer then confirms it.
  const change = (patch: Partial<ServerSettings>) => {
    setSettings({ ...settings, ...patch })
    void save(patch).then(setSettings)
  }

  return (
    <div className={styles.controls}>
      <label className={styles.control}>
        <span>Latency</span>
        <select
          data-testid="latency-select"
          value={settings.latencyMs}
          onChange={event => change({ latencyMs: Number(event.target.value) })}
        >
          {LATENCIES.map(option => (
            <option key={option.ms} value={option.ms}>
              {option.label}
            </option>
          ))}
        </select>
      </label>

      <label className={styles.control} data-down={settings.down}>
        <input
          type="checkbox"
          role="switch"
          data-testid="server-down"
          checked={settings.down}
          onChange={event => change({ down: event.target.checked })}
        />
        <span>{settings.down ? 'Server is down' : 'Break the server'}</span>
      </label>

      <button
        type="button"
        className="button button-quiet"
        onClick={async () => {
          const response = await fetch('/api/dev/reset', { method: 'POST' })
          setSettings(await response.json())
          onReset()
        }}
      >
        Reset demo
      </button>
    </div>
  )
}
