import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react'
import { Sheet } from './Sheet'
import { Portal } from '../overlay/Portal'
import { useFloating } from '../hooks/useFloating'
import { useViewport } from '../hooks/useViewport'
import { cls } from '../utils'
import shared from '../styles/shared.module.css'
import s from './ContextMenu.module.css'

export type ContextMenuItem =
  | {
      type?: 'item'
      id: string
      label: string
      icon?: ReactNode
      shortcut?: string
      danger?: boolean
      disabled?: boolean
      onSelect: () => void
    }
  | {
      type: 'separator'
      id?: string
    }
  | {
      type: 'label'
      id?: string
      label: string
    }

export type UseContextMenuOptions = {
  /** Accessible menu label. */
  label: string
  /** Menu entries. Return empty or pass `disabled` to suppress the menu. */
  items: ContextMenuItem[]
  /** Enable 500ms touch long-press trigger (default true). Set false when combined with touch reorder. */
  longPress?: boolean
  disabled?: boolean
  onOpenChange?: (open: boolean) => void
}

type AnchorPoint = {
  x: number
  y: number
  returnFocus: HTMLElement | null
}

const HOLD_MS = 500
const HOLD_SLOP = 8

export function useContextMenu({
  label,
  items,
  longPress = true,
  disabled = false,
  onOpenChange,
}: UseContextMenuOptions) {
  const [anchor, setAnchor] = useState<AnchorPoint | null>(null)
  const popRef = useRef<HTMLDivElement>(null)
  const holdRef = useRef({ timer: 0, fired: false, held: false, touch: false, x: 0, y: 0 })

  const { isPhone } = useViewport()
  const active = !disabled && items.length > 0
  const open = anchor !== null && active

  const close = useCallback(
    (restoreFocus = false) => {
      const target = restoreFocus ? anchor?.returnFocus : null
      setAnchor(null)
      onOpenChange?.(false)
      if (target && target.isConnected) target.focus({ preventScroll: true })
    },
    [anchor, onOpenChange],
  )

  const openAt = useCallback(
    (x: number, y: number, returnFocus: HTMLElement | null) => {
      if (!active) return
      setAnchor({ x, y, returnFocus })
      onOpenChange?.(true)
    },
    [active, onOpenChange],
  )

  const openForElement = useCallback(
    (element: HTMLElement | null) => {
      if (!active || !element) return
      const rect = element.getBoundingClientRect()
      openAt(rect.left + 8, rect.bottom + 4, element)
    },
    [active, openAt],
  )

  useEffect(() => () => window.clearTimeout(holdRef.current.timer), [])

  useFloating({
    open: open && !isPhone,
    anchorPoint: anchor,
    floatingRef: popRef,
    side: 'bottom',
    align: 'auto',
    gap: 0,
    margin: 12,
    onClose: (reason) => close(reason === 'escape'),
  })
  useLayoutEffect(() => {
    if (!open || isPhone) return
    popRef.current
      ?.querySelector<HTMLElement>('[role="menuitem"]:not(:disabled)')
      ?.focus({ preventScroll: true })
  }, [open, isPhone])

  function clearHold() {
    window.clearTimeout(holdRef.current.timer)
    holdRef.current.timer = 0
  }

  const targetProps = active
    ? {
        'aria-haspopup': 'menu' as const,
        'aria-expanded': open,
        'aria-keyshortcuts': 'Shift+F10 ContextMenu',
        'data-context-open': open || undefined,
        onContextMenu: (event: ReactMouseEvent<HTMLElement>) => {
          event.preventDefault()
          event.stopPropagation()
          const h = holdRef.current
          if (h.touch && event.nativeEvent.isTrusted) {
            if (h.fired) return
            clearHold()
            h.fired = true
          }
          openAt(event.clientX, event.clientY, event.currentTarget)
        },
        onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => {
          if (event.key === 'ContextMenu' || (event.key === 'F10' && event.shiftKey)) {
            event.preventDefault()
            event.stopPropagation()
            openForElement(event.currentTarget)
          }
        },
        onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
          const h = holdRef.current
          h.touch = event.pointerType === 'touch'
          h.fired = false
          h.held = false
          clearHold()
          if (!longPress || !h.touch) return
          const el = event.currentTarget
          h.x = event.clientX
          h.y = event.clientY
          h.timer = window.setTimeout(() => {
            h.timer = 0
            h.fired = true
            h.held = true
            window.getSelection?.()?.removeAllRanges?.()
            openAt(h.x, h.y, el)
          }, HOLD_MS)
        },
        onPointerMove: (event: ReactPointerEvent<HTMLElement>) => {
          const h = holdRef.current
          if (h.timer && Math.hypot(event.clientX - h.x, event.clientY - h.y) > HOLD_SLOP) {
            clearHold()
          }
        },
        onPointerUp: clearHold,
        onPointerCancel: clearHold,
        onClickCapture: (event: ReactMouseEvent<HTMLElement>) => {
          if (!holdRef.current.fired) return
          holdRef.current.fired = false
          event.preventDefault()
          event.stopPropagation()
        },
      }
    : {}

  function handleMenuKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    event.stopPropagation()
    if (event.key === 'Escape') {
      event.preventDefault()
      close(true)
      return
    }
    const buttons = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitem"]:not(:disabled)'),
    )
    if (!buttons.length) return
    const idx = buttons.indexOf(document.activeElement as HTMLButtonElement)
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      buttons[(idx + 1) % buttons.length].focus()
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      buttons[(idx - 1 + buttons.length) % buttons.length].focus()
    } else if (event.key === 'Home') {
      event.preventDefault()
      buttons[0].focus()
    } else if (event.key === 'End') {
      event.preventDefault()
      buttons[buttons.length - 1].focus()
    }
  }

  const menuContent = (
    <div
      role="menu"
      aria-label={label}
      onKeyDown={handleMenuKeyDown}
      onClick={(event) => event.stopPropagation()}
      onContextMenu={(event) => {
        event.preventDefault()
        event.stopPropagation()
      }}
    >
      {items.map((entry, idx) => {
        if (entry.type === 'separator')
          return <div key={entry.id ?? `sep-${idx}`} role="separator" className={s.contextSep} />
        if (entry.type === 'label')
          return (
            <div key={entry.id ?? `lbl-${idx}`} role="presentation" className={shared.optionGroup}>
              {entry.label}
            </div>
          )
        return (
          <button
            key={entry.id}
            type="button"
            role="menuitem"
            className={shared.optionItem}
            data-danger={entry.danger || undefined}
            disabled={entry.disabled}
            onClick={() => {
              close(false)
              entry.onSelect()
            }}
          >
            {entry.icon}
            <span className={s.contextItemRow}>
              <span>{entry.label}</span>
              {entry.shortcut && <span className={s.contextShortcut}>{entry.shortcut}</span>}
            </span>
          </button>
        )
      })}
    </div>
  )
  const menu = isPhone ? (
    <Sheet open={open} onClose={() => close(false)} side="bottom" title={label}>
      {menuContent}
    </Sheet>
  ) : (
    open && (
      <Portal>
        <div
          ref={popRef}
          className={cls(shared.popShell, shared.surface, s.contextMenu)}
          onClickCapture={(event) => {
            if (holdRef.current.held) {
              holdRef.current.held = false
              event.preventDefault()
              event.stopPropagation()
            }
          }}
          onPointerDown={() => {
            holdRef.current.held = false
          }}
        >
          {menuContent}
        </div>
      </Portal>
    )
  )

  return {
    open,
    targetProps,
    menu,
    openForElement,
    close,
  }
}

export type ContextMenuProps = UseContextMenuOptions & {
  children: ReactNode
  className?: string
}

export function ContextMenu({ children, className, ...options }: ContextMenuProps) {
  const { targetProps, menu } = useContextMenu(options)
  return (
    <>
      <div className={cls(s.contextTarget, className)} {...targetProps}>
        {children}
      </div>
      {menu}
    </>
  )
}
