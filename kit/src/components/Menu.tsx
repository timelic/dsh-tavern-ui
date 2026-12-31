import { useEffect, useRef, type KeyboardEvent, type ReactNode, type RefObject } from 'react'
import { Portal } from '../overlay/Portal'
import { useFloating } from '../hooks/useFloating'
import { useListNavigation } from '../hooks/useListNavigation'
import { useViewport } from '../hooks/useViewport'
import { Sheet } from './Sheet'
import { cls } from '../utils'
import shared from '../styles/shared.module.css'
import s from './Menu.module.css'
export type MenuItemEntry =
  | { type: 'separator'; id: string }
  | { type: 'label'; id: string; text: string }
  | {
      id: string
      label: ReactNode
      description?: string
      icon?: ReactNode
      shortcut?: string
      danger?: boolean
      disabled?: boolean
      selected?: boolean
    }
export type MenuProps = {
  open: boolean
  onClose: () => void
  anchor: ReactNode
  anchorRef?: RefObject<HTMLElement | null>
  items: readonly MenuItemEntry[]
  selectedId?: string
  selectedIds?: readonly string[]
  onSelect?: (id: string) => void
  side?: 'bottom' | 'top'
  align?: 'start' | 'end' | 'center' | 'auto'
  dense?: boolean
  maxVisibleRows?: number
  minWidthFromAnchor?: boolean
  search?: {
    label?: string
    clearLabel?: string
    value: string
    onChange: (val: string) => void
    emptyMessage?: string
  }
  menuLabel?: string
  sheetTitle?: string
  className?: string
}
export function Menu({
  open,
  onClose,
  anchor,
  anchorRef,
  items,
  selectedId,
  selectedIds,
  onSelect,
  side = 'bottom',
  align = 'start',
  dense,
  maxVisibleRows = 8,
  minWidthFromAnchor,
  search,
  menuLabel,
  sheetTitle,
  className,
}: MenuProps) {
  const wrapper = useRef<HTMLSpanElement>(null),
    floating = useRef<HTMLDivElement>(null),
    contentRef = useRef<HTMLDivElement>(null),
    searchRef = useRef<HTMLInputElement>(null)
  const { isPhone } = useViewport()
  const effectiveAnchor = anchorRef ?? wrapper
  useFloating({
    open: open && !isPhone,
    anchorRef: effectiveAnchor,
    floatingRef: floating,
    onClose: (reason) => {
      onClose()
      if (reason === 'escape') {
        const node = effectiveAnchor.current
        ;(node?.querySelector<HTMLElement>('button, [tabindex]') ?? node)?.focus()
      }
    },
    side,
    align,
    matchAnchorWidth: minWidthFromAnchor,
    depsKey: items,
  })
  const nav = useListNavigation({
    count: items.length,
    isDisabled: (i) => 'type' in items[i] || Boolean((items[i] as { disabled?: boolean }).disabled),
  })
  const active = nav.activeIndex
  useEffect(() => {
    if (open) {
      const target = selectedId ? items.findIndex((item) => !('type' in item) && item.id === selectedId) : -1
      nav.resetActiveIndex(target)
      if (!isPhone) (searchRef.current ?? contentRef.current)?.focus()
    }
  }, [open, isPhone])
  useEffect(() => {
    if (open && active >= 0)
      floating.current
        ?.querySelector<HTMLElement>(`[data-menu-index="${active}"]`)
        ?.scrollIntoView?.({ block: 'nearest' })
  }, [active, open])
  const handleKey = (event: KeyboardEvent<HTMLElement>) => {
    if (
      !(event.target === searchRef.current && (event.key === 'Home' || event.key === 'End')) &&
      nav.onKeyDown(event)
    )
      return
    if (event.key === 'Enter' || (event.key === ' ' && event.target !== searchRef.current)) {
      const item = items[active]
      if (item && !('type' in item) && !item.disabled) {
        event.preventDefault()
        onSelect?.(item.id)
      }
    }
  }
  const content = (
    <div ref={isPhone ? floating : contentRef} className={s.content} onKeyDown={handleKey} tabIndex={-1}>
      {search && (
        <div className={s.search}>
          <input
            ref={searchRef}
            aria-label={search.label ?? 'Search'}
            placeholder={search.label}
            value={search.value}
            onChange={(e) => search.onChange(e.target.value)}
          />
          {search.value && (
            <button
              type="button"
              aria-label={search.clearLabel ?? 'Clear'}
              onClick={() => search.onChange('')}
            >
              ×
            </button>
          )}
        </div>
      )}
      <div
        role="menu"
        aria-label={menuLabel}
        className={s.list}
        style={{ maxHeight: `${Math.max(1, maxVisibleRows) * (dense ? 32 : 40)}px` }}
      >
        {items.map((item, index) =>
          'type' in item ? (
            item.type === 'separator' ? (
              <div key={item.id} role="separator" className={s.separator} />
            ) : (
              <div key={item.id} className={shared.optionGroup}>
                {item.text}
              </div>
            )
          ) : (
            <button
              key={item.id}
              type="button"
              role={selectedId !== undefined ? 'menuitemradio' : 'menuitem'}
              aria-checked={
                selectedId !== undefined
                  ? Boolean(item.selected || item.id === selectedId)
                  : undefined
              }
              data-menu-index={index}
              data-highlighted={active === index}
              data-selected={
                item.selected || item.id === selectedId || selectedIds?.includes(item.id) || undefined
              }
              disabled={item.disabled}
              className={cls(shared.optionItem, s.item, dense && s.dense, item.danger && s.danger)}
              onMouseMove={() => nav.setActiveIndex(index)}
              onClick={() => onSelect?.(item.id)}
            >
              {item.icon && <span className={s.icon}>{item.icon}</span>}
              <span className={s.text}>
                {item.label}
                {item.description && <span className={s.description}>{item.description}</span>}
              </span>
              {item.shortcut && <span className={s.shortcut}>{item.shortcut}</span>}
              {(item.selected || item.id === selectedId || selectedIds?.includes(item.id)) && (
                <span aria-hidden="true" className={shared.optionCheck}>
                  ✓
                </span>
              )}
            </button>
          ),
        )}
        {!items.some((item) => !('type' in item)) && (
          <div className={s.empty}>{search?.emptyMessage ?? 'No items'}</div>
        )}
      </div>
    </div>
  )
  return (
    <>
      <span ref={wrapper} className={className}>
        {anchor}
      </span>
      {isPhone ? (
        <Sheet open={open} onClose={onClose} title={sheetTitle}>
          {content}
        </Sheet>
      ) : (
        open && (
          <Portal>
            <div ref={floating} tabIndex={-1} className={cls(shared.popShell, shared.surface, s.popup)}>
              {content}
            </div>
          </Portal>
        )
      )}
    </>
  )
}
