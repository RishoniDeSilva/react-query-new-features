export type ServerSettings = {
  latencyMs: number
  down: boolean
}

export const DEFAULT_SETTINGS: ServerSettings = { latencyMs: 600, down: false }

const store = globalThis as typeof globalThis & { __settings?: ServerSettings }

export function getSettings(): ServerSettings {
  return (store.__settings ??= { ...DEFAULT_SETTINGS })
}

export function updateSettings(patch: Partial<ServerSettings>): ServerSettings {
  const current = getSettings()
  if (typeof patch.latencyMs === 'number') {
    current.latencyMs = Math.min(5000, Math.max(0, patch.latencyMs))
  }
  if (typeof patch.down === 'boolean') current.down = patch.down
  return current
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export class ServerDownError extends Error {
  readonly status = 503
  constructor() {
    super('The server is down (simulated). Turn it back on in the network panel.')
  }
}

/** Every data call pays the same latency, and fails while the server is "down". */
export async function simulateNetwork() {
  const { latencyMs, down } = getSettings()
  await sleep(latencyMs)
  if (down) throw new ServerDownError()
}
