import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent,
} from 'react'
import { useField } from './Field'
import { Icon } from './Icon'
import { useControllableState } from '../hooks/useControllableState'
import { cls, isComposingEvent, mergeIds, mergeRefs } from '../utils'
import s from './NumberInput.module.css'

export type NumberInputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'value' | 'defaultValue' | 'size' | 'onChange' | 'type' | 'min' | 'max' | 'step'
> & {
  value?: number | null
  defaultValue?: number | null
  min?: number
  max?: number
  step?: number
  integer?: boolean
  allowEmpty?: boolean
  unit?: string
  /** Accessible name. Optional when nested inside `<Field>`. */
  label?: string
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
    disabled: disabledProp,
    error = false,
    name,
    onValueChange,
    onValueCommitted,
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

  const [current, setCurrent] = useControllableState<number | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  })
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
    setCurrent(next)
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
    if (isDisabled) return
    const base =
      Number.isFinite(Number(draft.trim())) && draft.trim() !== ''
        ? Number(draft.trim())
        : (current ?? min ?? 0)
    const next = clampNum(base + direction * step * multiplier, min, max, integer)
    setInvalid(false)
    setDraft(String(next))
    emit(next, true)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || isComposingEvent(event)) return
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

  const canDecrement = !isDisabled && (min === undefined || (current ?? min) > min)
  const canIncrement = !isDisabled && (max === undefined || (current ?? max) < max)

  const resolvedId = idProp ?? field?.id
  const mergedDescribedBy = mergeIds(ariaDescribedByProp, field?.describedBy)
  const resolvedInvalid =
    ariaInvalidProp ?? (error || invalid || field?.invalid ? true : undefined)
  const isInvalid =
    resolvedInvalid === true || resolvedInvalid === 'true' || error || invalid || Boolean(field?.invalid)
  const resolvedRequired = ariaRequiredProp ?? (field?.required || undefined)
  const resolvedLabelledBy =
    ariaLabelledByProp ?? (!label && !ariaLabelProp ? field?.labelId : undefined)

  return (
    <div
      className={cls(s.numField, size === 'sm' && s.numFieldSm, className)}
      data-disabled={isDisabled || undefined}
      data-invalid={isInvalid || undefined}
    >
      {showStepper && (
        <button
          type="button"
          className={s.numStep}
          aria-label={label ? `减少${label}` : '减少'}
          disabled={!canDecrement}
          tabIndex={-1}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => nudge(-1)}
        >
          <span className={s.numMinus} aria-hidden="true" />
        </button>
      )}
      <input
        {...rest}
        ref={mergeRefs(inputRef, ref)}
        id={resolvedId}
        type="text"
        inputMode={integer ? 'numeric' : 'decimal'}
        className={s.numInput}
        aria-label={ariaLabelProp ?? label}
        aria-labelledby={resolvedLabelledBy}
        aria-describedby={mergedDescribedBy}
        aria-invalid={resolvedInvalid}
        aria-required={resolvedRequired}
        data-invalid={isInvalid || undefined}
        value={draft}
        placeholder={placeholder}
        disabled={isDisabled}
        name={name}
        autoComplete="off"
        spellCheck={false}
        onFocus={(event) => {
          focusedRef.current = true
          onFocus?.(event)
        }}
        onChange={(event) => {
          const text = event.target.value
          setDraft(text)
          setInvalid(false)
          const trimmed = text.trim()
          if (trimmed === '' && allowEmpty) {
            setCurrent(null)
          } else {
            const parsed = Number(trimmed)
            if (trimmed !== '' && Number.isFinite(parsed) && (!integer || Number.isInteger(parsed))) {
              if ((min === undefined || parsed >= min) && (max === undefined || parsed <= max)) {
                setCurrent(parsed)
              }
            }
          }
        }}
        onBlur={(event) => {
          focusedRef.current = false
          commitDraft(draft)
          onBlur?.(event)
        }}
        onKeyDown={handleKeyDown}
      />
      {unit && <span className={s.numUnit}>{unit}</span>}
      {showStepper && (
        <button
          type="button"
          className={s.numStep}
          aria-label={label ? `增加${label}` : '增加'}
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
