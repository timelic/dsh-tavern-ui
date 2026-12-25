import {
  forwardRef,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { useField } from './Field'
import { useControllableState } from '../hooks/useControllableState'
import { cls, mergeIds, mergeRefs } from '../utils'
import s from './Slider.module.css'

export type SliderProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  'defaultValue' | 'onChange' | 'children'
> & {
  /** Controlled numeric value. */
  value?: number
  /** Initial value when uncontrolled. */
  defaultValue?: number
  min?: number
  max?: number
  step?: number
  /** Accessible name for the slider thumb/track. Optional when nested inside `<Field>`. */
  label?: string
  /** Called continuously during drag or keyboard adjustment. */
  onValueChange?: (value: number) => void
  /** Called once when the drag ends or on keyboard step. */
  onValueCommitted?: (value: number) => void
  /** Value restored on double-click of the track. */
  resetValue?: number
  /** Format the value for `aria-valuetext` and default output readout. */
  formatValue?: (value: number) => string
  /** Show the formatted value beside the track, or pass a custom render node. */
  showValue?: boolean | ((value: number) => ReactNode)
  size?: 'sm' | 'md'
  disabled?: boolean
  name?: string
  className?: string
}

function snapValue(raw: number, min: number, max: number, step: number): number {
  const clamped = Math.min(max, Math.max(min, raw))
  const stepped = Math.round((clamped - min) / step) * step + min
  return Number(Math.min(max, Math.max(min, stepped)).toFixed(6))
}

export const Slider = forwardRef<HTMLDivElement, SliderProps>(function Slider(
  {
    value,
    defaultValue,
    min = 0,
    max = 100,
    step = 1,
    label,
    onValueChange,
    onValueCommitted,
    resetValue,
    formatValue,
    showValue = false,
    size = 'md',
    disabled: disabledProp,
    name,
    className,
    id: idProp,
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledByProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
    'aria-required': ariaRequiredProp,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    onDoubleClick,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const field = useField()
  const isDisabled = disabledProp ?? field?.disabled ?? false

  const [current, setCurrent] = useControllableState<number>({
    value,
    defaultValue: () => snapValue(defaultValue ?? min, min, max, step),
    onChange: onValueChange,
  })
  const [dragging, setDragging] = useState(false)
  const [draft, setDraft] = useState<number | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const startValueRef = useRef<number>(min)

  const shown = draft ?? current
  const range = max - min
  const percent = range > 0 ? Math.max(0, Math.min(100, ((shown - min) / range) * 100)) : 0

  function valueFromClientX(clientX: number): number {
    const rect = trackRef.current?.getBoundingClientRect()
    if (!rect || rect.width <= 0) return shown
    const ratio = (clientX - rect.left) / rect.width
    return snapValue(min + ratio * range, min, max, step)
  }

  function applyLive(next: number) {
    setDraft(next)
    if (next !== shown) setCurrent(next)
  }

  function commitValue(next: number, origin: number) {
    setDraft(null)
    setDragging(false)
    if (next !== shown) setCurrent(next)
    if (Math.abs(next - origin) > 1e-9) {
      onValueCommitted?.(next)
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    onPointerDown?.(event)
    if (event.defaultPrevented || isDisabled || event.button > 0) return
    event.currentTarget.setPointerCapture?.(event.pointerId)
    event.currentTarget.focus({ preventScroll: true })
    startValueRef.current = current
    setDragging(true)
    applyLive(valueFromClientX(event.clientX))
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    onPointerMove?.(event)
    if (!dragging) return
    applyLive(valueFromClientX(event.clientX))
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    onPointerUp?.(event)
    if (!dragging) return
    commitValue(valueFromClientX(event.clientX), startValueRef.current)
  }

  function handlePointerCancel(event: PointerEvent<HTMLDivElement>) {
    onPointerCancel?.(event)
    if (!dragging) return
    commitValue(draft ?? current, startValueRef.current)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || isDisabled) return
    const deltaMap: Record<string, number> = {
      ArrowRight: 1,
      ArrowUp: 1,
      ArrowLeft: -1,
      ArrowDown: -1,
      PageUp: 10,
      PageDown: -10,
    }
    let next: number | null = null
    if (event.key === 'Home') next = min
    else if (event.key === 'End') next = max
    else if (event.key in deltaMap) {
      next = snapValue(current + deltaMap[event.key] * step, min, max, step)
    }
    if (next === null) return
    event.preventDefault()
    commitValue(next, current)
  }

  const formatted = formatValue ? formatValue(shown) : String(shown)
  const resolvedId = idProp ?? field?.id
  const mergedDescribedBy = mergeIds(ariaDescribedByProp, field?.describedBy)
  const resolvedInvalid = ariaInvalidProp ?? (field?.invalid ? true : undefined)
  const isInvalid = resolvedInvalid === true || resolvedInvalid === 'true'
  const resolvedRequired = ariaRequiredProp ?? (field?.required || undefined)
  const resolvedLabelledBy =
    ariaLabelledByProp ?? (!label && !ariaLabelProp ? field?.labelId : undefined)

  return (
    <div
      className={cls(s.slider, size === 'sm' && s.sliderSm, className)}
      data-disabled={isDisabled || undefined}
      data-dragging={dragging || undefined}
      data-invalid={isInvalid || undefined}
    >
      <div
        {...rest}
        ref={mergeRefs(trackRef, ref)}
        id={resolvedId}
        role="slider"
        tabIndex={isDisabled ? -1 : 0}
        aria-label={ariaLabelProp ?? label}
        aria-labelledby={resolvedLabelledBy}
        aria-describedby={mergedDescribedBy}
        aria-invalid={resolvedInvalid}
        aria-required={resolvedRequired}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={shown}
        aria-valuetext={formatValue ? formatted : undefined}
        aria-disabled={isDisabled || undefined}
        data-invalid={isInvalid || undefined}
        className={s.sliderTrack}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onDoubleClick={(event) => {
          onDoubleClick?.(event)
          if (!event.defaultPrevented && !isDisabled && resetValue !== undefined) {
            commitValue(snapValue(resetValue, min, max, step), current)
          }
        }}
        onKeyDown={handleKeyDown}
      >
        <span className={s.sliderRail} aria-hidden="true">
          <span className={s.sliderFill} style={{ width: `${percent}%` }} />
        </span>
        <span className={s.sliderThumb} style={{ left: `${percent}%` }} aria-hidden="true" />
      </div>
      {showValue !== false && (
        <output className={s.sliderOutput}>
          {typeof showValue === 'function' ? showValue(shown) : formatted}
        </output>
      )}
      {name && <input type="hidden" name={name} value={String(shown)} />}
    </div>
  )
})
