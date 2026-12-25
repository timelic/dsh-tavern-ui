import {
  forwardRef,
  useId,
  useMemo,
  useRef,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { MenuSurface } from '@seekbuddy/dsh-ui'
import { useField } from './Field'
import { Icon } from './Icon'
import { useControllableState } from '../hooks/useControllableState'
import { useDismiss } from '../hooks/useDismiss'
import { useFloating } from '../hooks/useFloating'
import { useListNavigation } from '../hooks/useListNavigation'
import { cls, isComposingEvent, mergeIds, mergeRefs } from '../utils'
import shared from '../styles/shared.module.css'
import s from './ChipInput.module.css'

export type ChipInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'defaultValue' | 'onChange' | 'type'
> & {
  /** Controlled list of tags/keywords. */
  value?: string[]
  /** Uncontrolled initial tags/keywords. */
  defaultValue?: string[]
  onValueChange?: (next: string[]) => void
  /** Accessible name for the input field. Optional when nested inside `<Field>`. */
  label?: string
  placeholder?: string
  /** Optional suggestion pool shown in a filterable dropdown. */
  suggestions?: string[]
  /** Allow creating new entries not in `suggestions` (default true). */
  allowCreate?: boolean
  /** Custom tokenizer; defaults to splitting on commas, Chinese commas/顿号 and newlines. */
  split?: (raw: string) => string[]
  /** Return an error message string to block adding invalid items. */
  validate?: (next: string[]) => string | undefined
  /** Optional click handler on an existing chip (e.g. filter or inspect). */
  onChipClick?: (item: string, index: number) => void
  /** Optional small prefix badge inside a chip (e.g. match mode tag). */
  renderChipPrefix?: (item: string, index: number) => ReactNode
  maxItems?: number
  disabled?: boolean
  className?: string
}

const DEFAULT_SPLIT = (text: string) =>
  [...new Set(text.split(/[,，、\n]/).map((part) => part.trim()).filter(Boolean))]

type SuggestionEntry = { kind: 'option'; value: string } | { kind: 'create'; value: string }

export const ChipInput = forwardRef<HTMLInputElement, ChipInputProps>(function ChipInput(
  {
    value,
    defaultValue = [],
    onValueChange,
    label,
    placeholder = '输入后回车添加…',
    suggestions,
    allowCreate = true,
    split = DEFAULT_SPLIT,
    validate,
    onChipClick,
    renderChipPrefix,
    maxItems,
    disabled: disabledProp,
    className,
    id: idProp,
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledByProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
    'aria-required': ariaRequiredProp,
    onFocus,
    onBlur,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const field = useField()
  const isDisabled = disabledProp ?? field?.disabled ?? false

  const [items, setItems] = useControllableState<string[]>({
    value,
    defaultValue,
    onChange: onValueChange,
  })

  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)

  const autoId = useId()
  const listId = `${autoId}-list`
  const errorId = `${autoId}-error`
  const wrapRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const popRef = useRef<HTMLDivElement>(null)

  const hasSuggestions = Array.isArray(suggestions)
  const atLimit = maxItems !== undefined && items.length >= maxItems

  const entries = useMemo<SuggestionEntry[]>(() => {
    if (!hasSuggestions) return []
    const q = draft.trim().toLowerCase()
    const taken = new Set(items.map((item) => item.toLowerCase()))
    const seen = new Set<string>()
    const prefix: string[] = []
    const contains: string[] = []

    for (const candidate of suggestions) {
      const low = candidate.toLowerCase()
      if (!low || taken.has(low) || seen.has(low)) continue
      seen.add(low)
      if (!q || low.startsWith(q)) prefix.push(candidate)
      else if (low.includes(q)) contains.push(candidate)
    }

    const matched = [...prefix, ...contains].slice(0, 30)
    const list: SuggestionEntry[] = matched.map((v) => ({ kind: 'option', value: v }))
    const raw = draft.trim()
    if (
      allowCreate &&
      raw &&
      !taken.has(q) &&
      !matched.some((candidate) => candidate.toLowerCase() === q)
    ) {
      list.push({ kind: 'create', value: raw })
    }
    return list
  }, [allowCreate, draft, hasSuggestions, items, suggestions])

  const showMenu = open && hasSuggestions && entries.length > 0 && !isDisabled && !atLimit
  const listNav = useListNavigation({ count: entries.length })
  const safeIndex = listNav.activeIndex

  useFloating({
    open: showMenu,
    anchorRef: wrapRef,
    floatingRef: popRef,
    manualPopover: true,
    side: 'bottom',
    align: 'start',
    gap: 4,
    margin: 12,
    matchAnchorWidth: true,
    depsKey: entries.length,
  })

  useDismiss({
    open: showMenu,
    refs: [wrapRef, popRef],
    onDismiss: () => setOpen(false),
  })

  function addRaw(raw: string): boolean {
    const pieces = split(raw)
    if (pieces.length === 0) return true
    const existing = new Set(items.map((w) => w.toLowerCase()))
    const appended: string[] = []
    for (const piece of pieces) {
      if (existing.has(piece.toLowerCase())) continue
      if (maxItems !== undefined && items.length + appended.length >= maxItems) break
      existing.add(piece.toLowerCase())
      appended.push(piece)
    }
    if (appended.length === 0) {
      setDraft('')
      return true
    }
    const next = [...items, ...appended]
    const problem = validate?.(next) ?? ''
    setError(problem)
    if (problem) return false
    setDraft('')
    listNav.resetActiveIndex()
    setItems(next)
    return true
  }

  function removeItem(target: string) {
    if (isDisabled) return
    const next = items.filter((item) => item !== target)
    setError('')
    setItems(next)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || isComposingEvent(event)) return

    if (showMenu && listNav.onKeyDown(event)) return

    if (event.key === 'Enter') {
      event.preventDefault()
      if (showMenu && safeIndex >= 0 && entries[safeIndex]) {
        addRaw(entries[safeIndex].value)
      } else if (draft.trim()) {
        addRaw(draft)
      }
      return
    }
    if (event.key === ',' || event.key === '，' || event.key === '、') {
      if (draft.trim()) {
        event.preventDefault()
        addRaw(draft)
      }
      return
    }
    if (event.key === 'Backspace' && draft === '' && items.length > 0) {
      event.preventDefault()
      removeItem(items[items.length - 1])
      return
    }
    if (event.key === 'Escape') {
      if (showMenu) {
        event.preventDefault()
        event.stopPropagation()
        setOpen(false)
      } else if (draft || error) {
        event.preventDefault()
        event.stopPropagation()
        setDraft('')
        setError('')
      }
    }
  }

  const resolvedId = idProp ?? field?.id
  const mergedDescribedBy = mergeIds(ariaDescribedByProp, field?.describedBy, error ? errorId : undefined)
  const resolvedInvalid = ariaInvalidProp ?? (error || field?.invalid ? true : undefined)
  const isInvalid =
    resolvedInvalid === true || resolvedInvalid === 'true' || Boolean(error || field?.invalid)
  const resolvedRequired = ariaRequiredProp ?? (field?.required || undefined)
  const resolvedLabelledBy =
    ariaLabelledByProp ?? (!label && !ariaLabelProp ? field?.labelId : undefined)

  return (
    <div className={cls(s.chipRoot, className)} data-disabled={isDisabled || undefined}>
      <div
        ref={wrapRef}
        className={s.chipBox}
        data-invalid={isInvalid || undefined}
        onClick={(event) => {
          if (isDisabled) return
          if ((event.target as HTMLElement).closest('button')) return
          inputRef.current?.focus()
        }}
      >
        {items.map((item, index) => (
          <span key={item} className={s.chipItem}>
            {renderChipPrefix && (
              <span className={s.chipPrefix}>{renderChipPrefix(item, index)}</span>
            )}
            {onChipClick ? (
              <button
                type="button"
                className={s.chipLabelBtn}
                disabled={isDisabled}
                onClick={() => onChipClick(item, index)}
              >
                {item}
              </button>
            ) : (
              <span className={s.chipLabel}>{item}</span>
            )}
            <button
              type="button"
              className={s.chipRemove}
              disabled={isDisabled}
              aria-label={`移除 ${item}`}
              onClick={() => removeItem(item)}
            >
              <Icon name="close" size={11} />
            </button>
          </span>
        ))}
        {!atLimit && (
          <input
            {...rest}
            ref={mergeRefs(inputRef, ref)}
            id={resolvedId}
            type="text"
            className={s.chipInput}
            value={draft}
            disabled={isDisabled}
            placeholder={items.length === 0 ? placeholder : ''}
            aria-label={ariaLabelProp ?? label}
            aria-labelledby={resolvedLabelledBy}
            aria-invalid={resolvedInvalid}
            aria-required={resolvedRequired}
            aria-describedby={mergedDescribedBy}
            data-invalid={isInvalid || undefined}
            role={hasSuggestions ? 'combobox' : undefined}
            aria-autocomplete={hasSuggestions ? 'list' : undefined}
            aria-expanded={hasSuggestions ? showMenu : undefined}
            aria-controls={hasSuggestions && showMenu ? listId : undefined}
            aria-activedescendant={
              hasSuggestions && showMenu && safeIndex >= 0 ? `${listId}-${safeIndex}` : undefined
            }
            autoComplete="off"
            spellCheck={false}
            onFocus={(event) => {
              onFocus?.(event)
              if (hasSuggestions) setOpen(true)
            }}
            onChange={(event) => {
              setDraft(event.target.value)
              setError('')
              listNav.resetActiveIndex()
              if (hasSuggestions) setOpen(true)
            }}
            onKeyDown={handleKeyDown}
            onBlur={(event) => {
              onBlur?.(event)
              if (draft.trim()) addRaw(draft)
              setOpen(false)
            }}
          />
        )}
      </div>
      {error && (
        <div id={errorId} className={shared.fieldError} role="alert">
          {error}
        </div>
      )}
      {hasSuggestions && (
        <div ref={popRef} popover="manual" className={shared.popShell}>
          {showMenu && (
            <MenuSurface phase="enter" className={s.chipMenu}>
              <div
                id={listId}
                role="listbox"
                aria-label={label ?? ariaLabelProp}
                aria-labelledby={!label && !ariaLabelProp ? resolvedLabelledBy : undefined}
                onMouseDown={(event) => event.preventDefault()}
              >
                {entries.map((entry, index) => (
                  <button
                    key={`${entry.kind}:${entry.value}`}
                    id={`${listId}-${index}`}
                    type="button"
                    role="option"
                    aria-selected={index === safeIndex}
                    data-highlighted={index === safeIndex || undefined}
                    className={cls(
                      shared.optionItem,
                      entry.kind === 'create' && s.chipCreateOption,
                    )}
                    onMouseEnter={() => listNav.setActiveIndex(index)}
                    onClick={() => addRaw(entry.value)}
                  >
                    {entry.kind === 'create' ? (
                      <>
                        <Icon name="plus" size={13} />
                        <span>新建「{entry.value}」</span>
                      </>
                    ) : (
                      <span>{entry.value}</span>
                    )}
                  </button>
                ))}
              </div>
            </MenuSurface>
          )}
        </div>
      )}
    </div>
  )
})
