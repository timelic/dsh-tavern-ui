import { useLayoutEffect, useRef, type RefObject } from 'react'
import { isComposingEvent } from '../utils'

/**
 * Internal attribute marking an editable control that currently owns Escape
 * (for example, an active draft cancel) so floating overlays skip capture-phase dismiss.
 */
export const ESCAPE_OWNER_ATTR = 'data-escape-owner'

function isEscapeOwnedEvent(event: KeyboardEvent): boolean {
  const target = event.target
  if (!target || typeof (target as Element).closest !== 'function') return false
  return (target as Element).closest(`[${ESCAPE_OWNER_ATTR}="true"]`) !== null
}

export type FloatingSide = 'bottom' | 'top'
export type FloatingAlign = 'start' | 'center' | 'end' | 'auto'

export type RectLike = {
  left: number
  top: number
  right: number
  bottom: number
  width: number
  height: number
}

export type FloatingOptions = {
  side?: FloatingSide
  align?: FloatingAlign
  gap?: number
  margin?: number
  minWidth?: number
  matchAnchorWidth?: boolean
}

export type FloatingResult = {
  left: number
  top: number
  placedSide: FloatingSide
  minWidth?: number
}

/**
 * Pure viewport-clamped floating placement utility shared across all overlay primitives
 * (Popover, Combobox, ChipInput, ColorPicker, ContextMenu, HelpTip).
 */
export function computeFloatingPosition(
  anchor: RectLike,
  floating: { width: number; height: number },
  viewport: { width: number; height: number },
  options: FloatingOptions = {},
): FloatingResult {
  const {
    side = 'bottom',
    align = 'start',
    gap = 4,
    margin = 12,
    minWidth,
    matchAnchorWidth = false,
  } = options

  const maxW = Math.max(0, viewport.width - margin * 2)
  const resolvedMinWidth = matchAnchorWidth
    ? Math.min(Math.max(anchor.width, minWidth ?? 0), maxW)
    : minWidth !== undefined
      ? Math.min(minWidth, maxW)
      : undefined
  const width = Math.max(floating.width, resolvedMinWidth ?? 0)
  const height = floating.height

  const fitsBelow = anchor.bottom + gap + height + margin <= viewport.height
  const fitsAbove = anchor.top - gap - height >= margin
  const placeAbove = side === 'top' ? fitsAbove || !fitsBelow : !fitsBelow && fitsAbove
  const rawTop = placeAbove ? anchor.top - gap - height : anchor.bottom + gap
  const top = Math.round(Math.max(margin, Math.min(viewport.height - height - margin, rawTop)))

  let desiredLeft: number
  if (align === 'center') {
    desiredLeft = anchor.left + anchor.width / 2 - width / 2
  } else if (align === 'end') {
    desiredLeft = anchor.right - width
  } else if (align === 'auto') {
    const preferEnd =
      anchor.left + width > viewport.width - margin ||
      anchor.left + anchor.width / 2 > viewport.width * 0.55
    desiredLeft = preferEnd ? anchor.right - width : anchor.left
  } else {
    desiredLeft = anchor.left
  }

  const left = Math.round(Math.max(margin, Math.min(desiredLeft, viewport.width - width - margin)))

  return {
    left,
    top,
    placedSide: placeAbove ? 'top' : 'bottom',
    minWidth: resolvedMinWidth !== undefined ? Math.round(resolvedMinWidth) : undefined,
  }
}

export type UseFloatingOptions = FloatingOptions & {
  open: boolean
  anchorRef: RefObject<HTMLElement | null>
  floatingRef: RefObject<HTMLElement | null>
  /** When true, calls `showPopover()` / `hidePopover()` on `floatingRef` for `popover="manual"`. */
  manualPopover?: boolean
  /** Optional Escape handler registered in capture phase while open so nested modals stay open. */
  onEscape?: () => void
  /** Optional dependency key to re-measure when floating content changes size. */
  depsKey?: unknown
}

export function useFloating({
  open,
  anchorRef,
  floatingRef,
  manualPopover = false,
  onEscape,
  side = 'bottom',
  align = 'start',
  gap = 4,
  margin = 12,
  minWidth,
  matchAnchorWidth = false,
  depsKey,
}: UseFloatingOptions) {
  const onEscapeRef = useRef(onEscape)
  onEscapeRef.current = onEscape
  const hasEscape = Boolean(onEscape)

  useLayoutEffect(() => {
    const floating = floatingRef.current
    const anchor = anchorRef.current
    if (!floating) return

    if (!open) {
      if (manualPopover && floating.matches(':popover-open')) floating.hidePopover()
      return
    }
    if (!anchor) return

    if (manualPopover && !floating.matches(':popover-open')) {
      floating.showPopover()
    }

    const doc = floating.ownerDocument
    const win = doc.defaultView ?? window

    const place = () => {
      if (!floating.matches(':popover-open')) return
      const rect = anchor.getBoundingClientRect()
      const pos = computeFloatingPosition(
        rect,
        { width: floating.offsetWidth, height: floating.offsetHeight },
        { width: win.innerWidth, height: win.innerHeight },
        { side, align, gap, margin, minWidth, matchAnchorWidth },
      )
      floating.style.left = `${pos.left}px`
      floating.style.top = `${pos.top}px`
      if (pos.minWidth !== undefined) floating.style.minWidth = `${pos.minWidth}px`
      floating.dataset.side = pos.placedSide
    }

    place()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(place) : null
    observer?.observe(floating)
    observer?.observe(anchor)
    const onKeyDown = hasEscape
      ? (event: KeyboardEvent) => {
          if (
            event.key !== 'Escape' ||
            event.defaultPrevented ||
            isComposingEvent(event) ||
            isEscapeOwnedEvent(event)
          ) {
            return
          }
          event.preventDefault()
          event.stopPropagation()
          onEscapeRef.current?.()
        }
      : null

    if (onKeyDown) doc.addEventListener('keydown', onKeyDown, true)
    win.addEventListener('resize', place)
    win.addEventListener('scroll', place, true)

    return () => {
      observer?.disconnect()
      if (onKeyDown) doc.removeEventListener('keydown', onKeyDown, true)
      win.removeEventListener('resize', place)
      win.removeEventListener('scroll', place, true)
    }
  }, [open, anchorRef, floatingRef, manualPopover, hasEscape, side, align, gap, margin, minWidth, matchAnchorWidth, depsKey])
}
