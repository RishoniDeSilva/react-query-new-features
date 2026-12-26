import { createContext, useContext, useEffect } from 'react'

export type MeterSnapshot = {
  /** Time at least one loading state was on screen (overlaps counted once). */
  totalMs: number
  /** How many loading states were shown. */
  shown: number
  active: number
}

export type LoadingMeter = ReturnType<typeof createLoadingMeter>

export function createLoadingMeter() {
  let active = 0
  let since = 0
  let totalMs = 0
  let shown = 0
  let snapshot: MeterSnapshot = { totalMs, shown, active }
  const listeners = new Set<() => void>()

  const emit = () => {
    snapshot = { totalMs, shown, active }
    listeners.forEach(listener => listener())
  }

  return {
    begin() {
      if (active === 0) since = performance.now()
      active += 1
      shown += 1
      emit()
      return () => {
        active -= 1
        if (active === 0) totalMs += performance.now() - since
        emit()
      }
    },
    subscribe(listener: () => void) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    snapshot: () => snapshot,
  }
}

export const MeterContext = createContext<LoadingMeter | null>(null)

/** While `loading` is true, the widget counts as showing a loading state. */
export function useLoadingMark(loading: boolean) {
  const meter = useContext(MeterContext)
  useEffect(() => (loading ? meter?.begin() : undefined), [meter, loading])
}
