import { useCallback, useEffect, useRef, useState } from 'react'

export type AnimatedPresenceState = {
  present: boolean
  closing: boolean
  onAnimationEnd: (event: { target: EventTarget; currentTarget: EventTarget }) => void
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches
}

/**
 * Keeps an overlay mounted long enough to play its CSS exit animation when
 * `open` transitions from `true` to `false`. Unmounts immediately when
 * `prefers-reduced-motion: reduce` is active or `exitMs <= 0`.
 */
export function useAnimatedPresence(open: boolean, exitMs: number): AnimatedPresenceState {
  const [present, setPresent] = useState(open)
  const timerRef = useRef<number | null>(null)

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null && typeof window !== 'undefined') {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  if (open && !present) {
    setPresent(true)
  }

  useEffect(() => {
    clearTimer()
    if (open) {
      setPresent(true)
      return
    }
    if (!present) return
    if (exitMs <= 0 || prefersReducedMotion() || typeof window === 'undefined') {
      setPresent(false)
      return
    }
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null
      setPresent(false)
    }, exitMs + 60)
    return clearTimer
  }, [open, present, exitMs, clearTimer])

  const onAnimationEnd = useCallback(
    (event: { target: EventTarget; currentTarget: EventTarget }) => {
      if (open || event.target !== event.currentTarget) return
      clearTimer()
      setPresent(false)
    },
    [open, clearTimer],
  )

  return { present: open || present, closing: !open && present, onAnimationEnd }
}
