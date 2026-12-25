import { useCallback, useInsertionEffect, useRef, useState } from 'react'

export type UseControllableStateOptions<T> = {
  value?: T
  defaultValue: T | (() => T)
  onChange?: (value: T) => void
}

type ControllableStateRef<T> = {
  current: T
  isControlled: boolean
  onChange?: (value: T) => void
  hasPending: boolean
  pending: T
  pendingToken: number
}

/**
 * Unified controlled/uncontrolled state hook.
 * When `value` is defined, the caller owns the state; otherwise internal React state is used.
 */
export function useControllableState<T>({ value, defaultValue, onChange }: UseControllableStateOptions<T>) {
  const [uncontrolled, setUncontrolled] = useState<T>(defaultValue)
  const isControlled = value !== undefined
  const current = isControlled ? value : uncontrolled

  const stateRef = useRef<ControllableStateRef<T>>({
    current,
    isControlled,
    onChange,
    hasPending: false,
    pending: current,
    pendingToken: 0,
  })

  useInsertionEffect(() => {
    const state = stateRef.current
    state.current = current
    state.isControlled = isControlled
    state.onChange = onChange
    state.hasPending = false
    state.pending = current
    state.pendingToken += 1
  })

  const setState = useCallback((next: T | ((prev: T) => T)) => {
    const state = stateRef.current
    const prev = state.hasPending ? state.pending : state.current
    const resolved = typeof next === 'function' ? (next as (prev: T) => T)(prev) : next

    if (Object.is(resolved, prev)) {
      return
    }

    state.hasPending = true
    state.pending = resolved

    if (!state.isControlled) {
      setUncontrolled(() => resolved)
      state.onChange?.(resolved)
      return
    }

    const token = ++state.pendingToken
    try {
      state.onChange?.(resolved)
    } finally {
      queueMicrotask(() => {
        if (state.pendingToken === token && state.isControlled) {
          state.hasPending = false
        }
      })
    }
  }, [])

  return [current, setState] as const
}
