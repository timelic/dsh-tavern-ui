import {
  useCallback,
  useEffect,
  useId,
  useInsertionEffect,
  useLayoutEffect,
  useRef,
  type RefObject,
} from 'react'
import { useControllableState } from './useControllableState'

export type UsePopoverSurfaceOptions = {
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  popoverRef: RefObject<HTMLElement | null>
  /** Optional anchor ref to ensure `popovertarget` stays bound on custom triggers. */
  anchorRef?: RefObject<HTMLElement | null>
}

export type UsePopoverSurfaceResult = {
  popoverId: string
  open: boolean
  setOpen: (next: boolean | ((prev: boolean) => boolean)) => void
}

function syncPopoverDom(node: HTMLElement, desired: boolean) {
  const actual = node.matches(':popover-open')
  if (desired && !actual && node.isConnected) {
    node.showPopover()
  } else if (!desired && actual) {
    node.hidePopover()
  }
}

/**
 * Synchronizes React open state with a native `popover="auto"` element:
 * - Drives programmatic open/close via `showPopover()` / `hidePopover()`.
 * - Bridges native `toggle` (trigger click & light-dismiss) back to controllable state
 *   without duplicate `onOpenChange` notifications.
 * - Reconciles controlled rejections on the next animation frame and cleans up pending RAF on unmount.
 */
export function usePopoverSurface({
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  disabled = false,
  popoverRef,
  anchorRef,
}: UsePopoverSurfaceOptions): UsePopoverSurfaceResult {
  const popoverId = useId()
  const isControlled = openProp !== undefined

  const [rawOpen, setRawOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: () => Boolean(defaultOpen && !disabled),
    onChange: onOpenChange,
  })

  const open = rawOpen && !disabled
  const stateRef = useRef({ open, disabled })

  useInsertionEffect(() => {
    stateRef.current.open = open
    stateRef.current.disabled = disabled
  })

  const setOpen = useCallback(
    (next: boolean | ((prev: boolean) => boolean)) => {
      if (stateRef.current.disabled) {
        const resolved = typeof next === 'function' ? next(stateRef.current.open) : next
        if (resolved) return
      }
      setRawOpen(next)
    },
    [setRawOpen],
  )

  useEffect(() => {
    if (disabled && rawOpen && !isControlled) {
      setRawOpen(false)
    }
  }, [disabled, rawOpen, isControlled, setRawOpen])

  useEffect(() => {
    const node = popoverRef.current
    if (!node) return
    if (anchorRef?.current) {
      anchorRef.current.setAttribute('popovertarget', popoverId)
    }

    let rafId: number | null = null
    const cancelReconcile = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId)
        rafId = null
      }
    }
    const scheduleReconcile = () => {
      cancelReconcile()
      rafId = requestAnimationFrame(() => {
        rafId = null
        if (!node.isConnected) return
        syncPopoverDom(node, stateRef.current.open)
      })
    }

    const onToggle = () => {
      const isDomOpen = node.matches(':popover-open')
      const { open: desired, disabled: isDisabled } = stateRef.current

      if (isDomOpen === desired) return

      if (isDisabled) {
        syncPopoverDom(node, false)
        return
      }

      setRawOpen(isDomOpen)
      scheduleReconcile()
    }

    node.addEventListener('toggle', onToggle)
    return () => {
      cancelReconcile()
      node.removeEventListener('toggle', onToggle)
    }
  }, [popoverId, popoverRef, anchorRef, setRawOpen])

  useLayoutEffect(() => {
    const node = popoverRef.current
    if (!node) return
    syncPopoverDom(node, open)
  }, [open, disabled, popoverRef])

  return { popoverId, open, setOpen }
}
