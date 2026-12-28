import { useLayoutEffect, useRef, type RefObject } from 'react'
import { ESCAPE_OWNER_ATTR, nextOverlayId, pushOverlay, type OverlayCloseReason } from '../overlay/OverlayStack'

export { ESCAPE_OWNER_ATTR }

export type FloatingSide = 'bottom' | 'top' | 'right' | 'left'
export type FloatingAlign = 'start' | 'center' | 'end' | 'auto'

export type RectLike = {
  left: number
  top: number
  right: number
  bottom: number
  width: number
  height: number
}

export type AnchorPoint = {
  x: number
  y: number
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
  maxHeight: number
  minWidth?: number
}

/**
 * Pure viewport-clamped floating position calculator.
 * Compatible with all browsers and WebViews (zero CSS Anchor Positioning / :popover-open dependency).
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
    margin = 10,
    minWidth,
    matchAnchorWidth = false,
  } = options

  const maxW = Math.max(0, viewport.width - margin * 2)
  const resolvedMinWidth = matchAnchorWidth
    ? Math.min(Math.max(anchor.width, minWidth ?? 0), maxW)
    : minWidth !== undefined
      ? Math.min(minWidth, maxW)
      : undefined
  const width = Math.min(maxW, Math.max(floating.width, resolvedMinWidth ?? 0))

  if (side === 'left' || side === 'right') {
    const spaceRight = viewport.width - anchor.right - gap - margin
    const spaceLeft = anchor.left - gap - margin
    const placeLeft = side === 'left' ? spaceLeft >= width || spaceLeft > spaceRight : spaceRight < width && spaceLeft > spaceRight
    const rawLeft = placeLeft ? anchor.left - gap - width : anchor.right + gap
    const left = Math.round(Math.max(margin, Math.min(viewport.width - width - margin, rawLeft)))
    const maxHeight = Math.max(120, Math.floor(viewport.height - margin * 2))
    const clampedH = Math.min(floating.height, maxHeight)
    const desiredTop =
      align === 'center'
        ? anchor.top + anchor.height / 2 - clampedH / 2
        : align === 'end'
          ? anchor.bottom - clampedH
          : anchor.top
    const top = Math.round(Math.max(margin, Math.min(viewport.height - clampedH - margin, desiredTop)))
    return {
      left,
      top,
      placedSide: placeLeft ? 'left' : 'right',
      maxHeight,
      minWidth: resolvedMinWidth !== undefined ? Math.round(resolvedMinWidth) : undefined,
    }
  }

  const below = Math.max(0, viewport.height - anchor.bottom - gap - margin)
  const above = Math.max(0, anchor.top - gap - margin)
  const fitsBelow = floating.height <= below
  const fitsAbove = floating.height <= above
  const placeAbove =
    side === 'top' ? fitsAbove || (!fitsBelow && above >= below) : !fitsBelow && above > below
  const maxHeight = Math.max(120, Math.floor(placeAbove ? above : below))
  const height = Math.min(floating.height, maxHeight)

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
    maxHeight,
    minWidth: resolvedMinWidth !== undefined ? Math.round(resolvedMinWidth) : undefined,
  }
}

export type UseFloatingOptions = FloatingOptions & {
  open: boolean
  anchorRef?: RefObject<HTMLElement | null>
  anchorPoint?: AnchorPoint | null
  floatingRef: RefObject<HTMLElement | null>
  /** Close handler registered on the unified OverlayStack (Escape + outside pointerdown). */
  onClose?: (reason: OverlayCloseReason) => void
  closeOnEscape?: boolean
  closeOnOutside?: boolean
  /** Disable positioning (e.g. when rendering as a mobile Bottom Sheet). */
  disabled?: boolean
  /** Optional dependency key to re-measure when floating content changes size. */
  depsKey?: unknown
}

export function useFloating({
  open,
  anchorRef,
  anchorPoint,
  floatingRef,
  onClose,
  closeOnEscape = true,
  closeOnOutside = true,
  disabled = false,
  side = 'bottom',
  align = 'start',
  gap = 4,
  margin = 10,
  minWidth,
  matchAnchorWidth = false,
  depsKey,
}: UseFloatingOptions) {
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose
  const overlayIdRef = useRef<string | null>(null)
  if (!overlayIdRef.current) overlayIdRef.current = nextOverlayId('dt-float')

  useLayoutEffect(() => {
    if (!open || !onCloseRef.current) return
    return pushOverlay({
      id: overlayIdRef.current!,
      // OverlayStack compares the first node with later body portals. The
      // trigger may live in an earlier app root than an unrelated sibling.
      getNodes: () => [floatingRef.current, anchorRef?.current],
      onClose: (reason) => onCloseRef.current?.(reason),
      closeOnEscape,
      closeOnOutside,
    })
  }, [open, anchorRef, floatingRef, closeOnEscape, closeOnOutside])

  useLayoutEffect(() => {
    const floating = floatingRef.current
    if (!open || !floating || disabled) return

    const getAnchorRect = (): RectLike | null => {
      if (anchorPoint) {
        return {
          left: anchorPoint.x,
          top: anchorPoint.y,
          right: anchorPoint.x,
          bottom: anchorPoint.y,
          width: 0,
          height: 0,
        }
      }
      return anchorRef?.current ? anchorRef.current.getBoundingClientRect() : null
    }

    const doc = floating.ownerDocument
    const win = doc.defaultView ?? window

    const place = () => {
      const rect = getAnchorRect()
      if (!rect) return
      const pos = computeFloatingPosition(
        rect,
        { width: floating.offsetWidth, height: floating.offsetHeight },
        { width: win.innerWidth, height: win.innerHeight },
        { side, align, gap, margin, minWidth, matchAnchorWidth },
      )
      floating.style.left = `${pos.left}px`
      floating.style.top = `${pos.top}px`
      floating.style.maxHeight = `${pos.maxHeight}px`
      if (pos.minWidth !== undefined) floating.style.minWidth = `${pos.minWidth}px`
      else floating.style.minWidth = ''
      floating.dataset.side = pos.placedSide
    }

    place()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(place) : null
    observer?.observe(floating)
    if (anchorRef?.current) observer?.observe(anchorRef.current)
    win.addEventListener('resize', place)
    win.addEventListener('scroll', place, true)

    return () => {
      observer?.disconnect()
      win.removeEventListener('resize', place)
      win.removeEventListener('scroll', place, true)
    }
  }, [
    open,
    disabled,
    anchorRef,
    anchorPoint?.x,
    anchorPoint?.y,
    floatingRef,
    side,
    align,
    gap,
    margin,
    minWidth,
    matchAnchorWidth,
    depsKey,
  ])
}
