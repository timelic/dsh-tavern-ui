import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { MenuSurface, focusWithoutRing } from '@seekbuddy/dsh-ui'
import { FieldReset, useField } from './Field'
import { Icon } from './Icon'
import { SearchInput } from './Input'
import { useControllableState } from '../hooks/useControllableState'
import { useFloating } from '../hooks/useFloating'
import { useListNavigation } from '../hooks/useListNavigation'
import { cls, isComposingEvent, mergeIds, mergeRefs } from '../utils'
import shared from '../styles/shared.module.css'
import s from './Combobox.module.css'

export type ComboboxOption = {
  value: string
  label: string
  group?: string
  description?: string
  keywords?: string
  icon?: ReactNode
  disabled?: boolean
}

export type ComboboxProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'children'
> & {
  label?: string
  options: ComboboxOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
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

export const Combobox = forwardRef<HTMLButtonElement, ComboboxProps>(function Combobox(
  {
    label,
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledByProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
    'aria-required': ariaRequiredProp,
    id: idProp,
    options,
    value,
    defaultValue = '',
    onValueChange,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    placeholder = '请选择',
    searchPlaceholder = '搜索选项…',
    emptyText = '没有匹配的选项',
    size = 'md',
    align = 'auto',
    clearable = false,
    disabled: disabledProp,
    name,
    className,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const field = useField()
  const isDisabled = disabledProp ?? field?.disabled ?? false

  const [current, setCurrent] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onValueChange,
  })

  const [open, setOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const [query, setQuery] = useState('')

  const popId = useId()
  const listId = `${popId}-list`
  const triggerRef = useRef<HTMLButtonElement>(null)
  const popRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const effectiveOpen = open && !isDisabled
  const effectiveOpenRef = useRef(effectiveOpen)
  effectiveOpenRef.current = effectiveOpen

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

  const isOptionDisabled = useCallback(
    (index: number) => Boolean(filtered[index]?.disabled),
    [filtered],
  )
  const listNav = useListNavigation({
    count: filtered.length,
    isDisabled: isOptionDisabled,
  })
  const highlightedOptionIndex = listNav.activeIndex

  useEffect(() => {
    const pop = popRef.current
    if (!pop) return
    const onToggle = () => {
      const isOpen = pop.matches(':popover-open')
      setOpen(isOpen)
      if (!isOpen) setQuery('')
      if (openProp !== undefined) {
        requestAnimationFrame(() => {
          if (!pop.isConnected) return
          const desired = effectiveOpenRef.current
          const actual = pop.matches(':popover-open')
          if (desired && !actual) pop.showPopover()
          else if (!desired && actual) pop.hidePopover()
        })
      }
    }
    pop.addEventListener('toggle', onToggle)
    return () => pop.removeEventListener('toggle', onToggle)
  }, [setOpen, openProp])

  useLayoutEffect(() => {
    const pop = popRef.current
    if (!pop) return
    const isDomOpen = pop.matches(':popover-open')
    if (effectiveOpen && !isDomOpen && pop.isConnected) {
      pop.showPopover()
    } else if (!effectiveOpen && isDomOpen) {
      pop.hidePopover()
    }
  }, [effectiveOpen])

  function closeAndFocusTrigger() {
    setOpen(false)
    if (triggerRef.current) focusWithoutRing(triggerRef.current, { preventScroll: true })
  }

  useFloating({
    open: effectiveOpen,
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
    if (!effectiveOpen) return
    const selectedIdx = filtered.findIndex((opt) => opt.value === current)
    listNav.resetActiveIndex(selectedIdx >= 0 ? selectedIdx : undefined)
    requestAnimationFrame(() => searchRef.current?.focus({ preventScroll: true }))
  }, [effectiveOpen])

  function pick(nextValue: string) {
    setCurrent(nextValue)
    closeAndFocusTrigger()
  }

  function handleSearchKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (isComposingEvent(event)) return
    if (listNav.onKeyDown(event)) return
    if (event.key === 'Enter' && highlightedOptionIndex >= 0) {
      event.preventDefault()
      const opt = filtered[highlightedOptionIndex]
      if (opt && !opt.disabled) pick(opt.value)
    }
  }

  const resolvedId = idProp ?? field?.id
  const mergedDescribedBy = mergeIds(ariaDescribedByProp, field?.describedBy)
  const resolvedInvalid = ariaInvalidProp ?? (field?.invalid ? true : undefined)
  const isInvalid = resolvedInvalid === true || resolvedInvalid === 'true'
  const resolvedRequired = ariaRequiredProp ?? (field?.required || undefined)
  const resolvedLabelledBy =
    ariaLabelledByProp ?? (!label && !ariaLabelProp ? field?.labelId : undefined)

  return (
    <span className={cls(s.comboWrap, className)}>
      <button
        type="button"
        {...rest}
        ref={mergeRefs(triggerRef, ref)}
        id={resolvedId}
        popoverTarget={popId}
        disabled={isDisabled}
        aria-label={
          ariaLabelProp ?? (label ? `${label} · ${selected?.label ?? placeholder}` : undefined)
        }
        aria-labelledby={resolvedLabelledBy}
        aria-describedby={mergedDescribedBy}
        aria-invalid={resolvedInvalid}
        aria-required={resolvedRequired}
        aria-haspopup="listbox"
        aria-expanded={effectiveOpen}
        aria-controls={effectiveOpen ? listId : undefined}
        className={cls(s.comboTrigger, size === 'sm' && s.comboTriggerSm)}
        data-empty={!selected || undefined}
        data-open={effectiveOpen || undefined}
        data-invalid={isInvalid || undefined}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (!event.defaultPrevented && !effectiveOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
            event.preventDefault()
            setOpen(true)
          }
        }}
      >
        <span className={s.comboValue}>
          {selected?.icon && <span className={s.comboLeadIcon}>{selected.icon}</span>}
          <span className={s.comboText}>{selected?.label ?? placeholder}</span>
        </span>
        {clearable && selected && !isDisabled && (
          <span
            role="button"
            tabIndex={-1}
            aria-label={label ? `清除${label}` : '清除'}
            className={s.comboClear}
            onClick={(event) => {
              event.preventDefault()
              event.stopPropagation()
              setCurrent('')
            }}
          >
            <Icon name="close" size={12} />
          </span>
        )}
        <Icon name="down" size={14} className={s.comboChevron} />
      </button>
      {name && <input type="hidden" name={name} value={current} />}
      <div ref={popRef} id={popId} popover="auto" className={shared.popShell}>
        {effectiveOpen && (
          <FieldReset>
            <MenuSurface phase="enter" className={s.comboMenu}>
            <div className={s.comboSearchRow}>
              <SearchInput
                ref={searchRef}
                size="sm"
                label={searchPlaceholder}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value)
                  listNav.resetActiveIndex()
                }}
                onClear={() => {
                  setQuery('')
                  listNav.resetActiveIndex()
                }}
                onKeyDown={handleSearchKeyDown}
                aria-controls={listId}
                aria-activedescendant={
                  highlightedOptionIndex >= 0 ? `${listId}-${highlightedOptionIndex}` : undefined
                }
              />
            </div>
            <div
              id={listId}
              role="listbox"
              aria-label={label ?? ariaLabelProp}
              aria-labelledby={!label && !ariaLabelProp ? resolvedLabelledBy : undefined}
              className={s.comboList}
            >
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
                        <div role="presentation" className={shared.optionGroup}>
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
                        className={shared.optionItem}
                        onMouseEnter={() => listNav.setActiveIndex(idx)}
                        onClick={() => !opt.disabled && pick(opt.value)}
                      >
                        {opt.icon && <span className={s.comboLeadIcon}>{opt.icon}</span>}
                        <span className={s.comboOptionCopy}>
                          <span className={s.comboOptionLabel}>{opt.label}</span>
                          {opt.description && (
                            <span className={s.comboOptionDesc}>{opt.description}</span>
                          )}
                        </span>
                        {isSelected && (
                          <Icon name="check" size={14} className={shared.optionCheck} />
                        )}
                      </button>
                    </div>
                  )
                })
              )}
            </div>
          </MenuSurface>
          </FieldReset>
        )}
      </div>
    </span>
  )
})
