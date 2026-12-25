import {
  forwardRef,
  useLayoutEffect,
  useRef,
  useState,
  type InputHTMLAttributes,
  type KeyboardEvent,
} from 'react'
import { Icon } from './Icon'
import { useFieldControl } from '../hooks/useFieldControl'
import { ESCAPE_OWNER_ATTR } from '../hooks/useFloating'
import { useTavernLocale } from '../locale'
import { cls, isComposingEvent, mergeRefs } from '../utils'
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
  /**
   * Out-of-range commit behavior:
   * - `'clamp'` (default): clamps out-of-range values to `[min, max]` on commit.
   * - `'strict'`: rejects out-of-range values as invalid and retains the draft without committing.
   */
  validationMode?: 'clamp' | 'strict'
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

const NUMBER_PATTERN = /^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?$/

function formatNum(value: number | null | undefined): string {
  return value === null || value === undefined || Number.isNaN(value) ? '' : String(value)
}

function normalizeZero(value: number): number {
  return Object.is(value, -0) ? 0 : value
}

function parseFiniteNumber(raw: string): number | null {
  const trimmed = raw.trim()
  if (trimmed === '' || !NUMBER_PATTERN.test(trimmed)) return null
  const parsed = Number(trimmed)
  if (!Number.isFinite(parsed)) return null
  return normalizeZero(parsed)
}

function clampNum(value: number, min?: number, max?: number, integer?: boolean): number {
  let next = integer ? Math.round(value) : value
  if (min !== undefined) next = Math.max(min, next)
  if (max !== undefined) next = Math.min(max, next)
  return normalizeZero(Number(next.toFixed(6)))
}

type ParseResult = { ok: true; value: number | null } | { ok: false }

function parseNumberText(
  raw: string,
  options: {
    min?: number
    max?: number
    integer: boolean
    allowEmpty: boolean
    clamp: boolean
  },
): ParseResult {
  const trimmed = raw.trim()
  if (trimmed === '') {
    return options.allowEmpty ? { ok: true, value: null } : { ok: false }
  }
  const parsed = parseFiniteNumber(trimmed)
  if (parsed === null) {
    return { ok: false }
  }
  if (options.integer && !Number.isInteger(parsed)) {
    return { ok: false }
  }
  const belowMin = options.min !== undefined && parsed < options.min
  const aboveMax = options.max !== undefined && parsed > options.max
  if (belowMin || aboveMax) {
    if (!options.clamp) return { ok: false }
    return { ok: true, value: clampNum(parsed, options.min, options.max, options.integer) }
  }
  return { ok: true, value: parsed }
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
    validationMode = 'clamp',
    unit,
    label,
    placeholder,
    size = 'md',
    showStepper = true,
    disabled: disabledProp,
    readOnly,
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
    onCompositionStart,
    onCompositionEnd,
    ...rest
  },
  ref,
) {
  const locale = useTavernLocale()
  const isReadOnly = Boolean(readOnly)
  const isControlled = value !== undefined

  const [uncontrolledValue, setUncontrolledValue] = useState<number | null>(defaultValue)
  const committedOrPropValue = isControlled ? value : uncontrolledValue

  // `null` means clean (display `formatNum(committedOrPropValue)`); string holds active or retained invalid draft.
  const [draft, setDraft] = useState<string | null>(null)
  const [invalid, setInvalid] = useState(false)

  const fieldControl = useFieldControl({
    id: idProp,
    disabled: disabledProp,
    label,
    invalid: Boolean(error || invalid),
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledByProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
    'aria-required': ariaRequiredProp,
  })
  const isDisabled = fieldControl.disabled
  const isInvalid = fieldControl.invalid

  const inputRef = useRef<HTMLInputElement | null>(null)
  const focusedRef = useRef(false)
  const composingRef = useRef(false)
  const sessionEndedRef = useRef(false)
  const draftRef = useRef<string | null>(draft)
  draftRef.current = draft

  const committedRef = useRef<number | null>(committedOrPropValue)
  const sessionBaselineRef = useRef<number | null>(committedOrPropValue)
  const liveValueRef = useRef<number | null>(committedOrPropValue)
  const prevValuePropRef = useRef<number | null | undefined>(value)

  function syncRefs(next: number | null) {
    committedRef.current = next
    sessionBaselineRef.current = next
    liveValueRef.current = next
  }

  useLayoutEffect(() => {
    if (!isControlled) return
    const propChanged = !Object.is(value, prevValuePropRef.current)
    prevValuePropRef.current = value

    if (draft === null && !invalid) {
      syncRefs(value)
      return
    }

    if (propChanged) {
      const isLivePreviewEcho = focusedRef.current && Object.is(value, liveValueRef.current)
      if (!isLivePreviewEcho) {
        draftRef.current = null
        setDraft(null)
        setInvalid(false)
        syncRefs(value)
      }
    }
  }, [isControlled, value, draft, invalid])

  function emitLivePreview(raw: string) {
    const parsed = parseNumberText(raw, {
      min,
      max,
      integer,
      allowEmpty,
      clamp: false,
    })
    if (parsed.ok && !Object.is(parsed.value, liveValueRef.current)) {
      liveValueRef.current = parsed.value
      onValueChange?.(parsed.value)
    }
  }

  function finishEditing(reason: 'commit' | 'cancel', options: { blur: boolean }): boolean {
    if (reason === 'cancel') {
      const restoreValue = sessionBaselineRef.current
      const shouldRevertLive = !Object.is(restoreValue, liveValueRef.current)
      sessionEndedRef.current = true
      composingRef.current = false
      draftRef.current = null
      setDraft(null)
      setInvalid(false)
      if (!isControlled) {
        liveValueRef.current = restoreValue
      }
      if (shouldRevertLive) {
        onValueChange?.(restoreValue)
      }
      if (options.blur) {
        inputRef.current?.blur()
      }
      return true
    }

    const currentDraft = draftRef.current
    if (!options.blur && currentDraft === null) {
      sessionEndedRef.current = true
      composingRef.current = false
      return true
    }

    const raw = currentDraft ?? formatNum(committedOrPropValue)
    const parsed = parseNumberText(raw, {
      min,
      max,
      integer,
      allowEmpty,
      clamp: validationMode !== 'strict',
    })

    if (!parsed.ok) {
      if (currentDraft === null) {
        draftRef.current = raw
        setDraft(raw)
      }
      setInvalid(true)
      return false
    }

    const next = parsed.value
    const baseline = sessionBaselineRef.current
    const changedFromBaseline = !Object.is(next, baseline)
    const changedFromLive = !Object.is(next, liveValueRef.current)

    sessionEndedRef.current = true
    composingRef.current = false
    draftRef.current = null
    setDraft(null)
    setInvalid(false)

    if (!isControlled) {
      setUncontrolledValue(next)
      syncRefs(next)
    }

    if (changedFromLive) {
      onValueChange?.(next)
    }
    if (changedFromBaseline) {
      onValueCommitted?.(next)
    }
    if (options.blur) {
      inputRef.current?.blur()
    }
    return true
  }

  function nudge(direction: 1 | -1, multiplier = 1) {
    if (isDisabled || isReadOnly) return
    const currentDraft = draftRef.current
    const parsedDraft = currentDraft !== null ? parseFiniteNumber(currentDraft) : null
    const base = parsedDraft ?? committedRef.current ?? min ?? 0
    const next = clampNum(base + direction * step * multiplier, min, max, integer)

    const baseline = focusedRef.current ? sessionBaselineRef.current : committedRef.current
    const changedFromBaseline = !Object.is(next, baseline)
    const changedFromLive = !Object.is(next, liveValueRef.current)

    composingRef.current = false
    draftRef.current = null
    setDraft(null)
    setInvalid(false)

    if (!isControlled) {
      setUncontrolledValue(next)
      syncRefs(next)
    }

    if (changedFromLive) {
      onValueChange?.(next)
    }
    if (changedFromBaseline) {
      onValueCommitted?.(next)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || isReadOnly || composingRef.current || isComposingEvent(event)) return
    if (event.key === 'ArrowUp') {
      event.preventDefault()
      nudge(1, event.shiftKey ? 10 : 1)
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      nudge(-1, event.shiftKey ? 10 : 1)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      finishEditing('commit', { blur: true })
    } else if (event.key === 'Escape') {
      if (draftRef.current === null && !invalid) return
      event.stopPropagation()
      event.preventDefault()
      finishEditing('cancel', { blur: true })
    }
  }

  const displayValue = draft !== null ? draft : formatNum(committedOrPropValue)
  const parsedDraftNum = draft !== null ? parseFiniteNumber(draft) : null
  const effectiveNumber = parsedDraftNum ?? committedOrPropValue

  const canStep = !isDisabled && !isReadOnly
  const ownsEscape = canStep && (draft !== null || invalid)
  const canDecrement =
    canStep && (min === undefined || effectiveNumber === null || effectiveNumber > min)
  const canIncrement =
    canStep && (max === undefined || effectiveNumber === null || effectiveNumber < max)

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
          aria-label={locale.decreaseLabel(label)}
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
        {...fieldControl.controlProps}
        type="text"
        inputMode={integer ? 'numeric' : 'decimal'}
        className={s.numInput}
        {...{ [ESCAPE_OWNER_ATTR]: ownsEscape ? 'true' : undefined }}
        value={displayValue}
        placeholder={placeholder}
        disabled={isDisabled}
        readOnly={readOnly}
        name={name}
        autoComplete="off"
        spellCheck={false}
        onFocus={(event) => {
          focusedRef.current = true
          sessionEndedRef.current = false
          sessionBaselineRef.current = committedRef.current
          onFocus?.(event)
        }}
        onCompositionStart={(event) => {
          composingRef.current = true
          onCompositionStart?.(event)
        }}
        onCompositionEnd={(event) => {
          composingRef.current = false
          const text = event.currentTarget.value
          draftRef.current = text
          setDraft(text)
          setInvalid(false)
          emitLivePreview(text)
          onCompositionEnd?.(event)
        }}
        onChange={(event) => {
          const text = event.target.value
          draftRef.current = text
          setDraft(text)
          setInvalid(false)
          const nativeComposing =
            'isComposing' in event.nativeEvent &&
            Boolean((event.nativeEvent as InputEvent).isComposing)
          if (!composingRef.current && !nativeComposing) {
            emitLivePreview(text)
          }
        }}
        onBlur={(event) => {
          focusedRef.current = false
          composingRef.current = false
          if (!isReadOnly && !sessionEndedRef.current) {
            finishEditing('commit', { blur: false })
          }
          onBlur?.(event)
        }}
        onKeyDown={handleKeyDown}
      />
      {unit && <span className={s.numUnit}>{unit}</span>}
      {showStepper && (
        <button
          type="button"
          className={s.numStep}
          aria-label={locale.increaseLabel(label)}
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
