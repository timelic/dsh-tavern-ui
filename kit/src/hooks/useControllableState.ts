import { useCallback, useRef, useState } from 'react'

export type UseControllableStateOptions<T> = {
  value?: T
  defaultValue: T | (() => T)
  onChange?: (value: T) => void
}

/**
 * Unified controlled/uncontrolled state hook.
 * When `value` is defined, the caller owns the state; otherwise internal React state is used.
 */
export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateOptions<T>) {
  const [uncontrolled, setUncontrolled] = useState<T>(defaultValue)
  const isControlled = value !== undefined
  const current = isControlled ? value : uncontrolled

  const currentRef = useRef(current)
  currentRef.current = current
  const isControlledRef = useRef(isControlled)
  isControlledRef.current = isControlled
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange

  const setState = useCallback((next: T | ((prev: T) => T)) => {
    const prev = currentRef.current
    const resolved = typeof next === 'function' ? (next as (prev: T) => T)(prev) : next
    if (!isControlledRef.current) {
      setUncontrolled(resolved)
    }
    if (!Object.is(resolved, prev)) {
      onChangeRef.current?.(resolved)
    }
  }, [])

  return [current, setState] as const
}
