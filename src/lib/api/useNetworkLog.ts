'use client'

import { useSyncExternalStore } from 'react'
import { networkLog, type NetworkEntry } from './networkLog'

const EMPTY: NetworkEntry[] = []

export function useNetworkLog(): NetworkEntry[] {
  return useSyncExternalStore(networkLog.subscribe, networkLog.snapshot, () => EMPTY)
}
