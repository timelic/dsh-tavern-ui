import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'

export type UseListReorderOptions = {
  /** Ordered list of item IDs. */
  ids: string[]
  /** Enable drag and keyboard reordering (default true). */
  enabled?: boolean
  /** Called once on drop or Alt+Arrow key with the moved `id` and target `beforeId` (`null` = move to end). */
  onMove: (id: string, beforeId: string | null) => void
}

export type ReorderRowProps = {
  'data-reorder-id'?: string
  'data-dragging'?: true
  'data-drop'?: 'before' | 'after'
  'aria-keyshortcuts'?: string
  onPointerDown?: (event: ReactPointerEvent<HTMLElement>) => void
  onKeyDown?: (event: ReactKeyboardEvent<HTMLElement>) => void
}

/** Pure helper that moves `id` immediately before `beforeId` (or to the end when `beforeId === null`). */
export function reorderItems<T>(
  list: readonly T[],
  getId: (item: T) => string,
  id: string,
  beforeId: string | null,
): T[] {
  const from = list.findIndex((item) => getId(item) === id)
  if (from < 0) return [...list]
  const next = [...list]
  const [moved] = next.splice(from, 1)
  if (beforeId === null) {
    next.push(moved)
    return next
  }
  const to = next.findIndex((item) => getId(item) === beforeId)
  if (to < 0) next.push(moved)
  else next.splice(to, 0, moved)
  return next
}

const HOLD_MS = 400
const SLOP_PX = 6
const EDGE_PX = 36

function findScrollParent(el: HTMLElement | null): HTMLElement | null {
  for (let node = el?.parentElement ?? null; node; node = node.parentElement) {
    const overflowY = getComputedStyle(node).overflowY
    if (overflowY === 'auto' || overflowY === 'scroll') return node
  }
  return null
}

/**
 * Headless list reorder hook inspired by DSH Tavern's pointer + touch-hold + Alt+ArrowUp/Down
 * interaction. Spread `getRowProps(id)` onto each row inside a `[role="listbox"]` or container
 * with `[data-reorder-list]`.
 */
export function useListReorder({ ids, enabled = true, onMove }: UseListReorderOptions) {
  const [drag, setDrag] = useState<{ id: string; before: string | null | undefined } | null>(null)
  const cleanupRef = useRef<(() => void) | null>(null)

  useEffect(() => () => cleanupRef.current?.(), [])

  function isNoop(id: string, before: string | null): boolean {
    const idx = ids.indexOf(id)
    return before === id || before === (ids[idx + 1] ?? null)
  }

  function beforeAt(container: Element, clientY: number): string | null {
    const rows = container.querySelectorAll<HTMLElement>('[data-reorder-id]')
    for (const row of rows) {
      const rect = row.getBoundingClientRect()
      if (clientY < rect.top + rect.height / 2) return row.dataset.reorderId ?? null
    }
    return null
  }

  function handlePointerDown(event: ReactPointerEvent<HTMLElement>, id: string) {
    if (!enabled || cleanupRef.current || event.button !== 0) return
    const target = event.target as HTMLElement | null
    if (target?.closest('[aria-haspopup], input, textarea, select, a')) return

    const rowEl = event.currentTarget
    const container =
      rowEl.closest('[data-reorder-list]') ??
      rowEl.closest('[role="listbox"]') ??
      rowEl.parentElement
    if (!container) return

    const touch = event.pointerType !== 'mouse'
    const pointerId = event.pointerId
    const x0 = event.clientX
    const y0 = event.clientY
    const scroller = findScrollParent(container as HTMLElement)
    const doc = rowEl.ownerDocument
    const win = doc.defaultView ?? window

    const state: {
      active: boolean
      moved: boolean
      before: string | null | undefined
      y: number
      timer: number
      frame: number
    } = { active: false, moved: false, before: undefined, y: y0, timer: 0, frame: 0 }

    const aim = () => {
      const next = beforeAt(container, state.y)
      const shown = isNoop(id, next) ? undefined : next
      if (shown !== state.before) {
        state.before = shown
        setDrag({ id, before: shown })
      }
    }

    const begin = () => {
      state.active = true
      state.timer = 0
      win.getSelection?.()?.removeAllRanges?.()
      setDrag({ id, before: undefined })
      const tick = () => {
        const rect = scroller?.getBoundingClientRect()
        if (rect && scroller) {
          const dir = state.y < rect.top + EDGE_PX ? -1 : state.y > rect.bottom - EDGE_PX ? 1 : 0
          if (dir !== 0) {
            scroller.scrollTop += dir * 8
            aim()
          }
        }
        state.frame = win.requestAnimationFrame(tick)
      }
      state.frame = win.requestAnimationFrame(tick)
    }

    const stop = () => {
      win.clearTimeout(state.timer)
      win.cancelAnimationFrame(state.frame)
      cleanupRef.current = null
      setDrag(null)
      doc.removeEventListener('pointermove', onMovePointer)
      doc.removeEventListener('pointerup', onUpPointer)
      doc.removeEventListener('pointercancel', onCancelPointer)
      doc.removeEventListener('touchmove', onTouchMove)
    }

    const onMovePointer = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return
      state.y = ev.clientY
      if (!state.active) {
        if (Math.hypot(ev.clientX - x0, ev.clientY - y0) <= SLOP_PX) return
        if (touch) {
          stop()
          return
        }
        begin()
      }
      if (Math.hypot(ev.clientX - x0, ev.clientY - y0) > SLOP_PX) state.moved = true
      ev.preventDefault()
      aim()
    }

    const onTouchMove = (ev: TouchEvent) => {
      if (state.active) ev.preventDefault()
    }

    const onUpPointer = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return
      const { active, before, moved } = state
      stop()
      if (!active) return
      const swallow = (clickEvent: MouseEvent) => {
        clickEvent.stopPropagation()
        clickEvent.preventDefault()
      }
      win.addEventListener('click', swallow, { capture: true, once: true })
      win.setTimeout(() => win.removeEventListener('click', swallow, true), 0)
      if (touch && !moved) {
        rowEl.dispatchEvent(
          new win.MouseEvent('contextmenu', {
            bubbles: true,
            cancelable: true,
            clientX: x0,
            clientY: y0,
          }),
        )
      } else if (before !== undefined) {
        onMove(id, before)
      }
    }

    const onCancelPointer = (ev: PointerEvent) => {
      if (ev.pointerId === pointerId) stop()
    }

    cleanupRef.current = stop
    doc.addEventListener('pointermove', onMovePointer)
    doc.addEventListener('pointerup', onUpPointer)
    doc.addEventListener('pointercancel', onCancelPointer)
    doc.addEventListener('touchmove', onTouchMove, { passive: false })

    if (touch) {
      state.timer = win.setTimeout(begin, HOLD_MS)
    }
  }

  function handleKeyDown(event: ReactKeyboardEvent<HTMLElement>, id: string) {
    if (!enabled || !event.altKey) return
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
    event.preventDefault()
    event.stopPropagation()
    const idx = ids.indexOf(id)
    if (event.key === 'ArrowUp' && idx > 0) onMove(id, ids[idx - 1])
    else if (event.key === 'ArrowDown' && idx < ids.length - 1) onMove(id, ids[idx + 2] ?? null)
  }

  const lastId = ids[ids.length - 1]

  function getRowProps(id: string): ReorderRowProps {
    if (!enabled) return {}
    const drop =
      drag && drag.before !== undefined
        ? drag.before === id
          ? 'before'
          : drag.before === null && id === lastId
            ? 'after'
            : undefined
        : undefined
    return {
      'data-reorder-id': id,
      'data-dragging': drag?.id === id ? true : undefined,
      'data-drop': drop,
      'aria-keyshortcuts': 'Alt+ArrowUp Alt+ArrowDown',
      onPointerDown: (event) => handlePointerDown(event, id),
      onKeyDown: (event) => handleKeyDown(event, id),
    }
  }

  return {
    getRowProps,
    dragging: drag !== null,
    draggingId: drag?.id ?? null,
  }
}
