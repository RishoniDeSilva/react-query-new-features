export type NetworkEntry = {
  id: number
  method: string
  path: string
  /** Which demo client sent it, e.g. "plain" or "react-query" on the Compare page. */
  client: string
  startedAt: number
  endedAt?: number
  status?: number
  outcome: 'pending' | 'ok' | 'failed' | 'cancelled'
}

const LIMIT = 200
let entries: NetworkEntry[] = []
let nextId = 1
const listeners = new Set<() => void>()

function publish(next: NetworkEntry[]) {
  entries = next.slice(-LIMIT)
  listeners.forEach(listener => listener())
}

export const networkLog = {
  start(method: string, path: string, client: string): number {
    const id = nextId++
    publish([
      ...entries,
      { id, method, path, client, startedAt: performance.now(), outcome: 'pending' },
    ])
    return id
  },

  finish(id: number, result: Pick<NetworkEntry, 'outcome' | 'status'>) {
    publish(
      entries.map(entry =>
        entry.id === id ? { ...entry, ...result, endedAt: performance.now() } : entry,
      ),
    )
  },

  clear() {
    publish([])
  },

  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },

  snapshot: () => entries,
}
