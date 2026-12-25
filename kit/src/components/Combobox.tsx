import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { MenuSurface, focusWithoutRing } from '@seekbuddy/dsh-ui'
import { Icon } from './Icon'
import { SearchInput } from './Input'
import { useFloating } from '../hooks/useFloating'
import { cls } from '../utils'
import s from '../Tavern.module.css'

export type ComboboxOption = {
  value: string
  label: string
  group?: string
  description?: string
  keywords?: string
  icon?: ReactNode
  disabled?: boolean
}

export type ComboboxProps = {
  label: string
  options: ComboboxOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  searchPlaceholder?: string
  emptyText?: string
  size?: 'sm' | 'md'
  align?: 'start' | 'end' | 'auto'
  clearable?: boolean
  disabled?: boolean
  name?: string
  className?: string
}

export function Combobox({
  label,
  options,
  value,
  defaultValue = '',
  onValueChange,
  placeholder = '请选择',
  searchPlaceholder = '搜索选项…',
  emptyText = '没有匹配的选项',
  size = 'md',
  align = 'auto',
  clearable = false,
  disabled = false,
  name,
  className,
}: ComboboxProps) {
  const controlled = value !== undefined
  const [uncontrolled, setUncontrolled] = useState(defaultValue)
  const current = controlled ? value : uncontrolled

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)

  const id = useId()
  const listId = `${id}-list`
  const triggerRef = useRef<HTMLButtonElement>(null)
  const popRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const selected = useMemo(
    () => options.find((opt) => opt.value === current),
    [options, current],
  )

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter((opt) => {
      const hay = `${opt.label} ${opt.value} ${opt.group ?? ''} ${opt.description ?? ''} ${opt.keywords ?? ''}`.toLowerCase()
      return hay.includes(q)
    })
  }, [options, query])

  const enabledIndices = useMemo(
    () => filtered.map((opt, idx) => (opt.disabled ? -1 : idx)).filter((idx) => idx >= 0),
    [filtered],
  )

  const activePos = enabledIndices.length > 0 ? Math.min(activeIndex, enabledIndices.length - 1) : -1
  const highlightedOptionIndex = activePos >= 0 ? enabledIndices[activePos] : -1

  useEffect(() => {
    const pop = popRef.current
    if (!pop) return
    const onToggle = () => {
      const isOpen = pop.matches(':popover-open')
      setOpen(isOpen)
      if (!isOpen) setQuery('')
    }
    pop.addEventListener('toggle', onToggle)
    return () => pop.removeEventListener('toggle', onToggle)
  }, [])

  useFloating({
    open,
    anchorRef: triggerRef,
    floatingRef: popRef,
    side: 'bottom',
    align,
    gap: 4,
    margin: 12,
    minWidth: 220,
    matchAnchorWidth: true,
    onEscape: closeAndFocusTrigger,
  })

  useLayoutEffect(() => {
    if (!open) return
    const selectedPos = enabledIndices.findIndex((idx) => filtered[idx]?.value === current)
    setActiveIndex(selectedPos >= 0 ? selectedPos : 0)
    requestAnimationFrame(() => searchRef.current?.focus({ preventScroll: true }))
  }, [open])

  function closeAndFocusTrigger() {
    if (popRef.current?.matches(':popover-open')) popRef.current.hidePopover()
    if (triggerRef.current) focusWithoutRing(triggerRef.current, { preventScroll: true })
  }

  function pick(nextValue: string) {
    if (!controlled) setUncontrolled(nextValue)
    if (nextValue !== current) onValueChange?.(nextValue)
    closeAndFocusTrigger()
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      closeAndFocusTrigger()
      return
    }
    const count = enabledIndices.length
    if (!count) return
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex((activePos + 1) % count)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex((activePos - 1 + count) % count)
    } else if (event.key === 'Home') {
      event.preventDefault()
      setActiveIndex(0)
    } else if (event.key === 'End') {
      event.preventDefault()
      setActiveIndex(count - 1)
    } else if (event.key === 'Enter' && highlightedOptionIndex >= 0) {
      event.preventDefault()
      const opt = filtered[highlightedOptionIndex]
      if (opt && !opt.disabled) pick(opt.value)
    }
  }

  return (
    <span className={cls(s.comboWrap, className)}>
      <button
        ref={triggerRef}
        type="button"
        popoverTarget={id}
        disabled={disabled}
        aria-label={`${label} · ${selected?.label ?? placeholder}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        className={cls(s.comboTrigger, size === 'sm' && s.comboTriggerSm)}
        data-empty={!selected || undefined}
        onKeyDown={(event) => {
          if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
            event.preventDefault()
            popRef.current?.showPopover()
          }
        }}
      >
        <span className={s.comboValue}>
          {selected?.icon && <span className={s.comboLeadIcon}>{selected.icon}</span>}
          <span className={s.comboText}>{selected?.label ?? placeholder}</span>
        </span>
        {clearable && selected && !disabled && (
          <span
            role="button"
            tabIndex={-1}
            aria-label={`清除${label}`}
            className={s.comboClear}
            onClick={(event) => {
              event.preventDefault()
              event.stopPropagation()
              if (!controlled) setUncontrolled('')
              onValueChange?.('')
            }}
          >
            <Icon name="close" size={12} />
          </span>
        )}
        <Icon name="down" size={14} className={s.comboChevron} />
      </button>
      {name && <input type="hidden" name={name} value={current} />}
      <div ref={popRef} id={id} popover="auto" className={s.popShell}>
        {open && (
          <MenuSurface phase="enter" className={s.comboMenu}>
            <div className={s.comboSearchRow}>
              <SearchInput
                ref={searchRef}
                size="sm"
                label={searchPlaceholder}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  setActiveIndex(0)
                }}
                onClear={() => {
                  setQuery('')
                  setActiveIndex(0)
                }}
                onKeyDown={handleSearchKeyDown}
                aria-controls={listId}
                aria-activedescendant={
                  highlightedOptionIndex >= 0 ? `${listId}-${highlightedOptionIndex}` : undefined
                }
              />
            </div>
            <div id={listId} role="listbox" aria-label={label} className={s.comboList}>
              {filtered.length === 0 ? (
                <div className={s.comboEmpty}>{emptyText}</div>
              ) : (
                filtered.map((opt, idx) => {
                  const showGroup = opt.group && (idx === 0 || filtered[idx - 1].group !== opt.group)
                  const isSelected = opt.value === current
                  const isHighlighted = idx === highlightedOptionIndex
                  return (
                    <div key={opt.value}>
                      {showGroup && (
                        <div role="presentation" className={s.comboGroup}>
                          {opt.group}
                        </div>
                      )}
                      <button
                        id={`${listId}-${idx}`}
                        type="button"
                        role="option"
                        disabled={opt.disabled}
                        aria-selected={isSelected}
                        data-highlighted={isHighlighted || undefined}
                        className={s.comboOption}
                        onMouseEnter={() => {
                          const pos = enabledIndices.indexOf(idx)
                          if (pos >= 0) setActiveIndex(pos)
                        }}
                        onClick={() => !opt.disabled && pick(opt.value)}
                      >
                        {opt.icon && <span className={s.comboLeadIcon}>{opt.icon}</span>}
                        <span className={s.comboOptionCopy}>
                          <span className={s.comboOptionLabel}>{opt.label}</span>
                          {opt.description && (
                            <span className={s.comboOptionDesc}>{opt.description}</span>
                          )}
                        </span>
                        {isSelected && <Icon name="check" size={14} className={s.comboCheck} />}
                      </button>
                    </div>
                  )
                })
              )}
            </div>
          </MenuSurface>
        )}
      </div>
    </span>
  )
}
