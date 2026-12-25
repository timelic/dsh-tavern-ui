import {
  forwardRef,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { cls, mergeRefs } from '../utils'
import s from '../Tavern.module.css'

export type SliderProps = {
  /** Controlled numeric value. */
  value?: number
  /** Initial value when uncontrolled. */
  defaultValue?: number
  min?: number
  max?: number
  step?: number
  /** Accessible name for the slider thumb/track. */
  label: string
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
    disabled = false,
    name,
    className,
  },
  ref,
) {
  const controlled = value !== undefined
  const [uncontrolled, setUncontrolled] = useState(() =>
    snapValue(defaultValue ?? min, min, max, step),
  )
  const [dragging, setDragging] = useState(false)
  const [draft, setDraft] = useState<number | null>(null)
  const trackRef = useRef<HTMLDivElement | null>(null)
  const startValueRef = useRef<number>(min)

  const current = controlled ? value : uncontrolled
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
    if (!controlled) setUncontrolled(next)
    if (next !== shown) onValueChange?.(next)
  }

  function commitValue(next: number, origin: number) {
    setDraft(null)
    setDragging(false)
    if (!controlled) setUncontrolled(next)
    if (next !== shown) onValueChange?.(next)
    if (Math.abs(next - origin) > 1e-9) {
      onValueCommitted?.(next)
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (disabled || event.button > 0) return
    event.currentTarget.setPointerCapture?.(event.pointerId)
    event.currentTarget.focus({ preventScroll: true })
    startValueRef.current = current
    setDragging(true)
    applyLive(valueFromClientX(event.clientX))
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!dragging) return
    applyLive(valueFromClientX(event.clientX))
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (!dragging) return
    commitValue(valueFromClientX(event.clientX), startValueRef.current)
  }

  function handlePointerCancel() {
    if (!dragging) return
    commitValue(draft ?? current, startValueRef.current)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (disabled) return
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

  return (
    <div
      className={cls(s.slider, size === 'sm' && s.sliderSm, className)}
      data-disabled={disabled || undefined}
      data-dragging={dragging || undefined}
    >
      <div
        ref={mergeRefs(trackRef, ref)}
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={shown}
        aria-valuetext={formatValue ? formatted : undefined}
        aria-disabled={disabled || undefined}
        className={s.sliderTrack}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onDoubleClick={
          !disabled && resetValue !== undefined
            ? () => commitValue(snapValue(resetValue, min, max, step), current)
            : undefined
        }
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
