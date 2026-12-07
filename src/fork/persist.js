'use client'

// A setting remembered in this browser, through the shared store wrapper. Lives in the fork folder
// because fork panels keep their own state (the Layers tree, collapsed panels) alongside Scootch's.
import { useCallback, useEffect, useState } from 'react'
import { store } from '../inspect'

export function usePersisted(key, initial) {
  const [value, setValue] = useState(initial)
  useEffect(() => {
    // Nothing saved (or storage blocked): keep the default
    const saved = store.get(key, undefined)
    if (saved !== undefined) setValue(saved)
  }, [key])
  const set = useCallback(
    (next) =>
      setValue((v) => {
        const value = typeof next === 'function' ? next(v) : next
        store.set(key, value)
        return value
      }),
    [key],
  )
  return [value, set]
}
