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
import { MenuSurface } from '@seekbuddy/dsh-ui'
import { Icon } from './Icon'
import { cls } from '../utils'
import s from '../Tavern.module.css'

export type ChipInputProps = {
  /** Controlled list of tags/keywords. */
  value?: string[]
  /** Uncontrolled initial tags/keywords. */
  defaultValue?: string[]
  onValueChange?: (next: string[]) => void
  /** Accessible name for the input field. */
  label: string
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

export function ChipInput({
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
  disabled = false,
  className,
}: ChipInputProps) {
  const controlled = value !== undefined
  const [uncontrolled, setUncontrolled] = useState<string[]>(defaultValue)
  const items = controlled ? value : uncontrolled

  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const id = useId()
  const listId = `${id}-list`
  const errorId = `${id}-error`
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

  const showMenu = open && hasSuggestions && entries.length > 0 && !disabled && !atLimit
  const safeIndex = entries.length > 0 ? Math.min(activeIndex, entries.length - 1) : 0

  useLayoutEffect(() => {
    const pop = popRef.current
    const wrap = wrapRef.current
    if (!pop || !wrap) return
    if (showMenu) {
      if (!pop.matches(':popover-open')) pop.showPopover()
      const place = () => {
        if (!pop.matches(':popover-open')) return
        const rect = wrap.getBoundingClientRect()
        const gap = 4
        const margin = 12
        const fitsBelow = rect.bottom + gap + pop.offsetHeight + margin <= innerHeight
        const top = fitsBelow
          ? rect.bottom + gap
          : Math.max(margin, rect.top - gap - pop.offsetHeight)
        const left = Math.max(margin, Math.min(rect.left, innerWidth - rect.width - margin))
        pop.style.left = `${left}px`
        pop.style.top = `${top}px`
        pop.style.minWidth = `${Math.min(rect.width, innerWidth - margin * 2)}px`
      }
      place()
      window.addEventListener('resize', place)
      window.addEventListener('scroll', place, true)
      return () => {
        window.removeEventListener('resize', place)
        window.removeEventListener('scroll', place, true)
      }
    } else if (pop.matches(':popover-open')) {
      pop.hidePopover()
    }
  }, [showMenu, entries.length])

  useEffect(() => {
    if (!showMenu) return
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (wrapRef.current?.contains(target) || popRef.current?.contains(target)) return
      setOpen(false)
    }
    document.addEventListener('pointerdown', onDown, true)
    return () => document.removeEventListener('pointerdown', onDown, true)
  }, [showMenu])

  function commit(next: string[]) {
    if (!controlled) setUncontrolled(next)
    onValueChange?.(next)
  }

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
    setActiveIndex(0)
    commit(next)
    return true
  }

  function removeItem(target: string) {
    if (disabled) return
    const next = items.filter((item) => item !== target)
    setError('')
    commit(next)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return

    if (showMenu && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault()
      setActiveIndex(
        (safeIndex + (event.key === 'ArrowDown' ? 1 : -1) + entries.length) % entries.length,
      )
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      if (showMenu && entries[safeIndex]) {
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

  return (
    <div className={cls(s.chipRoot, className)} data-disabled={disabled || undefined}>
      <div
        ref={wrapRef}
        className={s.chipBox}
        data-invalid={error ? true : undefined}
        onClick={(event) => {
          if (disabled) return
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
                disabled={disabled}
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
              disabled={disabled}
              aria-label={`移除 ${item}`}
              onClick={() => removeItem(item)}
            >
              <Icon name="close" size={11} />
            </button>
          </span>
        ))}
        {!atLimit && (
          <input
            ref={inputRef}
            type="text"
            className={s.chipInput}
            value={draft}
            disabled={disabled}
            placeholder={items.length === 0 ? placeholder : ''}
            aria-label={label}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? errorId : undefined}
            role={hasSuggestions ? 'combobox' : undefined}
            aria-autocomplete={hasSuggestions ? 'list' : undefined}
            aria-expanded={hasSuggestions ? showMenu : undefined}
            aria-controls={hasSuggestions && showMenu ? listId : undefined}
            aria-activedescendant={
              hasSuggestions && showMenu ? `${listId}-${safeIndex}` : undefined
            }
            autoComplete="off"
            spellCheck={false}
            onFocus={() => {
              if (hasSuggestions) setOpen(true)
            }}
            onChange={(event) => {
              setDraft(event.target.value)
              setError('')
              setActiveIndex(0)
              if (hasSuggestions) setOpen(true)
            }}
            onKeyDown={handleKeyDown}
            onBlur={() => {
              if (draft.trim()) addRaw(draft)
              setOpen(false)
            }}
          />
        )}
      </div>
      {error && (
        <div id={errorId} className={s.chipError} role="alert">
          {error}
        </div>
      )}
      {hasSuggestions && (
        <div ref={popRef} popover="manual" className={s.popShell}>
          {showMenu && (
            <MenuSurface phase="enter" className={s.chipMenu}>
              <div
                id={listId}
                role="listbox"
                aria-label={label}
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
                      s.comboOption,
                      entry.kind === 'create' && s.chipCreateOption,
                    )}
                    onMouseEnter={() => setActiveIndex(index)}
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
}
