import { useCallback, useEffect, useRef } from 'react'

/**
 * Runs an action once the caller stops firing it for `delay` ms. Keyed, so each cart row
 * (or note field) debounces independently — clicking + on one product must not delay the
 * pending update of another.
 */
export function useDebouncedAction(delay = 400) {
  const timers = useRef(new Map<string, number>())

  useEffect(() => {
    const pending = timers.current
    return () => {
      pending.forEach((timer) => window.clearTimeout(timer))
      pending.clear()
    }
  }, [])

  return useCallback(
    (key: string, action: () => void) => {
      const existing = timers.current.get(key)
      if (existing !== undefined) {
        window.clearTimeout(existing)
      }

      timers.current.set(
        key,
        window.setTimeout(() => {
          timers.current.delete(key)
          action()
        }, delay),
      )
    },
    [delay],
  )
}
