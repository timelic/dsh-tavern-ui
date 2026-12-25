import { forwardRef, type HTMLAttributes, type ReactNode } from 'react'
import { cls } from '../utils'
import s from './Progress.module.css'

export type ProgressTone = 'accent' | 'success' | 'warning' | 'error'

export type ProgressProps = HTMLAttributes<HTMLDivElement> & {
  /** Current value. Omit or pass `null` for an indeterminate bar. */
  value?: number | null
  max?: number
  label: string
  /** Optional custom value readout; pass `true` to show percentage. */
  showValue?: boolean | ReactNode
  tone?: ProgressTone
  size?: 'sm' | 'md'
  className?: string
}

export const Progress = forwardRef<HTMLDivElement, ProgressProps>(function Progress(
  {
    value,
    max = 100,
    label,
    showValue = false,
    tone = 'accent',
    size = 'md',
    className,
    ...rest
  },
  ref,
) {
  const indeterminate = value === undefined || value === null
  const clamped = indeterminate ? 0 : Math.min(max, Math.max(0, value))
  const percent = max > 0 ? Math.round((clamped / max) * 100) : 0

  return (
    <div
      ref={ref}
      {...rest}
      className={cls(s.progress, size === 'sm' && s.progressSm, className)}
      data-tone={tone}
      data-indeterminate={indeterminate || undefined}
    >
      {showValue !== false && (
        <div className={s.progressHead}>
          <span className={s.progressLabel}>{label}</span>
          <span className={s.progressValue}>
            {showValue === true ? (indeterminate ? '…' : `${percent}%`) : showValue}
          </span>
        </div>
      )}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={indeterminate ? undefined : clamped}
        className={s.progressTrack}
      >
        <div
          className={cls(s.progressFill, indeterminate && s.progressIndeterminate)}
          style={indeterminate ? undefined : { width: `${percent}%` }}
        />
      </div>
    </div>
  )
})

export type MeterSegment = {
  id: string
  label: string
  value: number
  tone?: ProgressTone | 'neutral' | 'done'
}

export type MeterProps = HTMLAttributes<HTMLDivElement> & {
  label: string
  max: number
  segments: MeterSegment[]
  /** Optional right-aligned summary (e.g. "42k / 128k"). */
  summary?: ReactNode
  showLegend?: boolean
  size?: 'sm' | 'md'
  className?: string
}

export const Meter = forwardRef<HTMLDivElement, MeterProps>(function Meter(
  {
    label,
    max,
    segments,
    summary,
    showLegend = true,
    size = 'md',
    className,
    ...rest
  },
  ref,
) {
  const total = segments.reduce((sum, seg) => sum + Math.max(0, seg.value), 0)
  const clampedTotal = Math.min(max, total)
  const denom = Math.max(max, total, 1)

  return (
    <div
      ref={ref}
      {...rest}
      className={cls(s.meter, size === 'sm' && s.progressSm, className)}
    >
      <div className={s.progressHead}>
        <span className={s.progressLabel}>{label}</span>
        {summary !== undefined && <span className={s.progressValue}>{summary}</span>}
      </div>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={clampedTotal}
        className={s.meterTrack}
      >
        {segments.map((seg) => {
          const width = (Math.max(0, seg.value) / denom) * 100
          if (width <= 0) return null
          return (
            <span
              key={seg.id}
              className={s.meterSeg}
              data-tone={seg.tone ?? 'accent'}
              title={`${seg.label}: ${seg.value}`}
              style={{ width: `${width}%` }}
            />
          )
        })}
      </div>
      {showLegend && (
        <div className={s.meterLegend}>
          {segments.map((seg) => (
            <span key={seg.id} className={s.meterLegendItem}>
              <span
                className={s.meterDot}
                data-tone={seg.tone ?? 'accent'}
                aria-hidden="true"
              />
              <span className={s.meterLegendLabel}>{seg.label}</span>
            </span>
          ))}
        </div>
      )}
    </div>
  )
})
