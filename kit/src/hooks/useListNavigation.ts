import { useCallback, useMemo, useState, type KeyboardEvent } from 'react'

export type UseListNavigationOptions = {
  count: number
  isDisabled?: (index: number) => boolean
  loop?: boolean
}

export type UseListNavigationResult = {
  /** Active item index in the full list (`-1` when no enabled items exist). */
  activeIndex: number
  /** Move highlight to a specific item index (ignored when disabled or out of range). */
  setActiveIndex: (index: number) => void
  /** Reset highlight to the first enabled item, or to `preferredIndex` if enabled. */
  resetActiveIndex: (preferredIndex?: number) => void
  /** Handles ArrowDown / ArrowUp / Home / End over enabled items. Returns true when handled. */
  onKeyDown: (event: KeyboardEvent<HTMLElement>) => boolean
}

/**
 * Shared roving/active-index keyboard navigation helper over enabled list items
 * (`ArrowDown`, `ArrowUp`, `Home`, `End`) used by Combobox and ChipInput.
 */
export function useListNavigation({
  count,
  isDisabled,
  loop = true,
}: UseListNavigationOptions): UseListNavigationResult {
  const [pos, setPos] = useState(0)

  const enabledIndices = useMemo(() => {
    const list: number[] = []
    for (let i = 0; i < count; i++) {
      if (!isDisabled?.(i)) list.push(i)
    }
    return list
  }, [count, isDisabled])

  const safePos =
    enabledIndices.length > 0 ? Math.max(0, Math.min(pos, enabledIndices.length - 1)) : -1
  const activeIndex = safePos >= 0 ? enabledIndices[safePos] : -1

  const setActiveIndex = useCallback(
    (index: number) => {
      const nextPos = enabledIndices.indexOf(index)
      if (nextPos >= 0) setPos(nextPos)
    },
    [enabledIndices],
  )

  const resetActiveIndex = useCallback(
    (preferredIndex?: number) => {
      if (preferredIndex !== undefined) {
        const nextPos = enabledIndices.indexOf(preferredIndex)
        setPos(nextPos >= 0 ? nextPos : 0)
      } else {
        setPos(0)
      }
    },
    [enabledIndices],
  )

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>): boolean => {
      const len = enabledIndices.length
      if (len === 0) return false
      if (event.key === 'ArrowDown') {
        event.preventDefault()
        setPos(loop ? (safePos + 1) % len : Math.min(safePos + 1, len - 1))
        return true
      }
      if (event.key === 'ArrowUp') {
        event.preventDefault()
        setPos(loop ? (safePos - 1 + len) % len : Math.max(safePos - 1, 0))
        return true
      }
      if (event.key === 'Home') {
        event.preventDefault()
        setPos(0)
        return true
      }
      if (event.key === 'End') {
        event.preventDefault()
        setPos(len - 1)
        return true
      }
      return false
    },
    [enabledIndices.length, loop, safePos],
  )

  return {
    activeIndex,
    setActiveIndex,
    resetActiveIndex,
    onKeyDown,
  }
}
