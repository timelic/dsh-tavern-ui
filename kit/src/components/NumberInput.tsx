import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { Icon } from './Icon'
import { cls, mergeRefs } from '../utils'
import s from '../Tavern.module.css'

export type NumberInputProps = {
  value?: number | null
  defaultValue?: number | null
  min?: number
  max?: number
  step?: number
  integer?: boolean
  allowEmpty?: boolean
  unit?: string
  label: string
  placeholder?: string
  size?: 'sm' | 'md'
  showStepper?: boolean
  disabled?: boolean
  error?: boolean
  name?: string
  onValueChange?: (value: number | null) => void
  onValueCommitted?: (value: number | null) => void
  className?: string
}

function formatNum(value: number | null | undefined): string {
  return value === null || value === undefined || Number.isNaN(value) ? '' : String(value)
}

function clampNum(value: number, min?: number, max?: number, integer?: boolean): number {
  let next = integer ? Math.round(value) : value
  if (min !== undefined) next = Math.max(min, next)
  if (max !== undefined) next = Math.min(max, next)
  return Number(next.toFixed(6))
}

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  {
    value,
    defaultValue = null,
    min,
    max,
    step = 1,
    integer = false,
    allowEmpty = false,
    unit,
    label,
    placeholder,
    size = 'md',
    showStepper = true,
    disabled = false,
    error = false,
    name,
    onValueChange,
    onValueCommitted,
    className,
  },
  ref,
) {
  const controlled = value !== undefined
  const [uncontrolled, setUncontrolled] = useState<number | null>(defaultValue)
  const current = controlled ? value : uncontrolled
  const [draft, setDraft] = useState(() => formatNum(current))
  const [invalid, setInvalid] = useState(false)
  const focusedRef = useRef(false)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (!focusedRef.current) {
      setDraft(formatNum(current))
      setInvalid(false)
    }
  }, [current])

  function emit(next: number | null, commit: boolean) {
    if (!controlled) setUncontrolled(next)
    onValueChange?.(next)
    if (commit) onValueCommitted?.(next)
  }

  function commitDraft(raw: string): boolean {
    const trimmed = raw.trim()
    if (!trimmed) {
      if (allowEmpty) {
        setInvalid(false)
        setDraft('')
        if (current !== null) emit(null, true)
        return true
      }
      setInvalid(true)
      return false
    }
    const parsed = Number(trimmed)
    if (!Number.isFinite(parsed) || (integer && !Number.isInteger(parsed))) {
      setInvalid(true)
      return false
    }
    const clamped = clampNum(parsed, min, max, integer)
    setInvalid(false)
    setDraft(String(clamped))
    if (clamped !== current) emit(clamped, true)
    return true
  }

  function nudge(direction: 1 | -1, multiplier = 1) {
    if (disabled) return
    const base = Number.isFinite(Number(draft.trim())) && draft.trim() !== ''
      ? Number(draft.trim())
      : (current ?? min ?? 0)
    const next = clampNum(base + direction * step * multiplier, min, max, integer)
    setInvalid(false)
    setDraft(String(next))
    emit(next, true)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || event.keyCode === 229) return
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      nudge(1, event.shiftKey ? 10 : 1)
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      nudge(-1, event.shiftKey ? 10 : 1)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      if (commitDraft(draft)) event.currentTarget.blur()
    } else if (event.key === 'Escape') {
      event.stopPropagation()
      event.preventDefault()
      setDraft(formatNum(current))
      setInvalid(false)
      event.currentTarget.blur()
    }
  }

  const canDecrement = !disabled && (min === undefined || (current ?? min) > min)
  const canIncrement = !disabled && (max === undefined || (current ?? max) < max)

  return (
    <div
      className={cls(s.numField, size === 'sm' && s.numFieldSm, className)}
      data-disabled={disabled || undefined}
      data-invalid={error || invalid || undefined}
    >
      {showStepper && (
        <button
          type="button"
          className={s.numStep}
          aria-label={`减少${label}`}
          disabled={!canDecrement}
          tabIndex={-1}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => nudge(-1)}
        >
          <span className={s.numMinus} aria-hidden="true" />
        </button>
      )}
      <input
        ref={mergeRefs(inputRef, ref)}
        type="text"
        inputMode={integer ? 'numeric' : 'decimal'}
        className={s.numInput}
        aria-label={label}
        aria-invalid={error || invalid || undefined}
        value={draft}
        placeholder={placeholder}
        disabled={disabled}
        name={name}
        autoComplete="off"
        spellCheck={false}
        onFocus={() => {
          focusedRef.current = true
        }}
        onChange={(event) => {
          const text = event.target.value
          setDraft(text)
          setInvalid(false)
          const trimmed = text.trim()
          if (trimmed === '' && allowEmpty) {
            if (!controlled) setUncontrolled(null)
            onValueChange?.(null)
          } else {
            const parsed = Number(trimmed)
            if (trimmed !== '' && Number.isFinite(parsed) && (!integer || Number.isInteger(parsed))) {
              if ((min === undefined || parsed >= min) && (max === undefined || parsed <= max)) {
                if (!controlled) setUncontrolled(parsed)
                onValueChange?.(parsed)
              }
            }
          }
        }}
        onBlur={() => {
          focusedRef.current = false
          commitDraft(draft)
        }}
        onKeyDown={handleKeyDown}
      />
      {unit && <span className={s.numUnit}>{unit}</span>}
      {showStepper && (
        <button
          type="button"
          className={s.numStep}
          aria-label={`增加${label}`}
          disabled={!canIncrement}
          tabIndex={-1}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => nudge(1)}
        >
          <Icon name="plus" size={12} />
        </button>
      )}
    </div>
  )
})
