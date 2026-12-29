import { useCallback, useSyncExternalStore } from 'react'
import { storage, type Schema } from './storage'

export function useStored<K extends keyof Schema>(key: K): [Schema[K], (value: Schema[K]) => void] {
  const value = useSyncExternalStore(storage.subscribe, () => storage.get(key))
  return [value, useCallback((next: Schema[K]) => storage.set(key, next), [key])]
}
