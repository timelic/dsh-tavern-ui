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
import { Portal } from '../overlay/Portal'
import { FieldReset } from './Field'
import { Sheet } from './Sheet'
import { useViewport } from '../hooks/useViewport'
import { Icon } from './Icon'
import { SearchInput } from './Input'
import { useControllableState } from '../hooks/useControllableState'
import { useFieldControl } from '../hooks/useFieldControl'
import { useFloating } from '../hooks/useFloating'
import { useListNavigation } from '../hooks/useListNavigation'
import { useTavernLocale } from '../locale'
import { cls, isComposingEvent, mergeRefs } from '../utils'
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
  variant?: 'outline' | 'filled'
  focusSearchOnSheet?: boolean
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
    placeholder,
    searchPlaceholder,
    variant = 'outline',
    focusSearchOnSheet = false,
    emptyText,
    size = 'md',
    align = 'auto',
    clearable = false,
    disabled: disabledProp,
    name,
    className,
    onKeyDown,
    onClick,
    ...rest
  },
  ref,
) {
  const locale = useTavernLocale()
  const resolvedPlaceholder = placeholder ?? locale.selectPlaceholder
  const resolvedSearchPlaceholder = searchPlaceholder ?? locale.searchOptionsPlaceholder
  const resolvedEmptyText = emptyText ?? locale.noMatchingOptions
  const [current, setCurrent] = useControllableState<string>({
    value,
    defaultValue,
    onChange: onValueChange,
  })
  const [query, setQuery] = useState('')

  const triggerRef = useRef<HTMLButtonElement>(null)
  const popRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const selected = useMemo(() => options.find((opt) => opt.value === current), [options, current])

  const fieldControl = useFieldControl({
    id: idProp,
    disabled: disabledProp,
    label,
    ariaLabel: ariaLabelProp ?? (label ? `${label} · ${selected?.label ?? resolvedPlaceholder}` : undefined),
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledByProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
    'aria-required': ariaRequiredProp,
  })
  const isDisabled = fieldControl.disabled

  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen && !isDisabled,
    onChange: onOpenChange,
  })
  const effectiveOpen = open && !isDisabled
  useEffect(() => {
    if (isDisabled && openProp === undefined && open) setOpen(false)
  }, [isDisabled, open, openProp, setOpen])
  const popId = useId()
  const { isPhone } = useViewport()
  const listId = `${popId}-list`

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter((opt) => {
      const hay =
        `${opt.label} ${opt.value} ${opt.group ?? ''} ${opt.description ?? ''} ${opt.keywords ?? ''}`.toLowerCase()
      return hay.includes(q)
    })
  }, [options, query])

  const isOptionDisabled = useCallback((index: number) => Boolean(filtered[index]?.disabled), [filtered])
  const listNav = useListNavigation({
    count: filtered.length,
    isDisabled: isOptionDisabled,
  })
  const highlightedOptionIndex = listNav.activeIndex

  useEffect(() => {
    if (!effectiveOpen) setQuery('')
  }, [effectiveOpen])

  function closeAndFocusTrigger() {
    setOpen(false)
    if (triggerRef.current) triggerRef.current.focus({ preventScroll: true })
  }

  useFloating({
    open: effectiveOpen && !isPhone,
    anchorRef: triggerRef,
    floatingRef: popRef,
    side: 'bottom',
    align,
    gap: 4,
    margin: 12,
    minWidth: 220,
    matchAnchorWidth: true,
    onClose: (reason) => {
      if (reason === 'escape') closeAndFocusTrigger()
      else setOpen(false)
    },
  })

  useLayoutEffect(() => {
    if (!effectiveOpen) return
    const selectedIdx = filtered.findIndex((opt) => opt.value === current)
    listNav.resetActiveIndex(selectedIdx >= 0 ? selectedIdx : undefined)
    const frame = requestAnimationFrame(() => {
      if (!isPhone) searchRef.current?.focus({ preventScroll: true })
    })
    return () => cancelAnimationFrame(frame)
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

  const menuContent = (
    <>
      <div className={s.comboSearchRow}>
        <SearchInput
          ref={searchRef}
          data-modal-autofocus={isPhone && focusSearchOnSheet || undefined}
          size="sm"
          label={resolvedSearchPlaceholder}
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
      <div id={listId} role="listbox" {...fieldControl.surfaceLabelProps} className={s.comboList}>
        {filtered.length === 0 ? (
          <div role="status" className={s.comboEmpty}>{resolvedEmptyText}</div>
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
                    {opt.description && <span className={s.comboOptionDesc}>{opt.description}</span>}
                  </span>
                  {isSelected && <Icon name="check" size={14} className={shared.optionCheck} />}
                </button>
              </div>
            )
          })
        )}
      </div>
    </>
  )

  return (
    <span className={cls(s.comboWrap, className)}>
      <button
        type="button"
        {...rest}
        ref={mergeRefs(triggerRef, ref)}
        {...fieldControl.controlProps}
        disabled={isDisabled}
        aria-haspopup="listbox"
        aria-expanded={effectiveOpen}
        aria-controls={effectiveOpen ? listId : undefined}
        className={cls(s.comboTrigger, variant === 'filled' && s.filled, size === 'sm' && s.comboTriggerSm)}
        data-empty={!selected || undefined}
        data-open={effectiveOpen || undefined}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) setOpen(!effectiveOpen)
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event)
          if (
            !event.defaultPrevented &&
            !effectiveOpen &&
            (event.key === 'ArrowDown' || event.key === 'ArrowUp')
          ) {
            event.preventDefault()
            setOpen(true)
          }
        }}
      >
        <span className={s.comboValue}>
          {selected?.icon && <span className={s.comboLeadIcon}>{selected.icon}</span>}
          <span className={s.comboText}>{selected?.label ?? resolvedPlaceholder}</span>
        </span>
        {clearable && selected && !isDisabled && (
          <span
            role="button"
            tabIndex={-1}
            aria-label={label ? locale.clearField(label) : locale.clear}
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
      {isPhone ? (
        <Sheet
          open={effectiveOpen}
          onClose={() => setOpen(false)}
          side="bottom"
          title={label ?? resolvedPlaceholder}
        >
          <FieldReset>
            <div className={cls(s.comboMenu, s.sheetMenu)}>{menuContent}</div>
          </FieldReset>
        </Sheet>
      ) : (
        effectiveOpen && (
          <Portal>
            <div ref={popRef} id={popId} className={cls(shared.popShell, shared.surface, s.comboMenu)}>
              <FieldReset>{menuContent}</FieldReset>
            </div>
          </Portal>
        )
      )}
    </span>
  )
})
