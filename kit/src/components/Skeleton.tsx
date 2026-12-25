import { forwardRef, useEffect, useRef, useState, type CSSProperties, type HTMLAttributes } from 'react'
import { useTavernLocale } from '../locale'
import { cls } from '../utils'
import s from './Skeleton.module.css'

export type SkeletonProps = HTMLAttributes<HTMLSpanElement> & {
  width?: number | string
  height?: number | string
  circle?: boolean
  className?: string
  style?: CSSProperties
}

export const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(function Skeleton(
  { width, height, circle = false, className, style, ...rest },
  ref,
) {
  return (
    <span
      ref={ref}
      aria-hidden="true"
      {...rest}
      className={cls(s.skeleton, circle && s.skeletonCircle, className)}
      style={{
        width: typeof width === 'number' ? `${width}px` : width,
        height: typeof height === 'number' ? `${height}px` : height,
        ...style,
      }}
    />
  )
})

export type PanelSkeletonShape = 'rows' | 'fields' | 'tiles' | 'line'

export type PanelSkeletonProps = {
  /** Layout geometry matching the target surface. */
  shape?: PanelSkeletonShape
  /** Number of placeholder items. */
  count?: number
  /** Show a leading thumbnail square on `rows`. */
  lead?: boolean
  /** Accessible status label. */
  label?: string
  /** Delay before showing the elapsed-seconds hint (ms). Set 0 to disable. */
  elapsedDelayMs?: number
  className?: string
}

const DEFAULT_COUNTS: Record<PanelSkeletonShape, number> = {
  rows: 5,
  fields: 4,
  tiles: 6,
  line: 1,
}

const ROW_WIDTHS = [46, 64, 38, 56, 72, 42, 60, 34]

export function PanelSkeleton({
  shape = 'rows',
  count,
  lead = false,
  label,
  elapsedDelayMs = 2000,
  className,
}: PanelSkeletonProps) {
  const locale = useTavernLocale()
  const resolvedLabel = label ?? locale.loading
  const startedRef = useRef<number>(Date.now())
  const [elapsedMs, setElapsedMs] = useState(0)

  useEffect(() => {
    if (shape === 'line' || elapsedDelayMs <= 0) return
    startedRef.current = Date.now()
    setElapsedMs(0)
    const timer = window.setInterval(() => {
      setElapsedMs(Date.now() - startedRef.current)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [shape, elapsedDelayMs])

  if (shape === 'line') {
    return (
      <span
        className={cls(s.panelSkelLine, className)}
        role="status"
        aria-label={resolvedLabel}
        aria-busy="true"
      >
        <span className={s.skeleton} aria-hidden="true" />
      </span>
    )
  }

  const total = count && count > 0 ? count : DEFAULT_COUNTS[shape]
  const showElapsed = elapsedDelayMs > 0 && elapsedMs >= elapsedDelayMs
  const seconds = Math.floor(elapsedMs / 1000)

  return (
    <div
      className={cls(s.panelSkel, className)}
      data-shape={shape}
      role="status"
      aria-label={resolvedLabel}
      aria-busy="true"
    >
      <div className={cls(s.panelSkelGrid, shape === 'tiles' && s.panelSkelTiles)} aria-hidden="true">
        {Array.from({ length: total }, (_, index) => {
          const share = ROW_WIDTHS[index % ROW_WIDTHS.length]
          const itemStyle = {
            '--skel-index': index,
            '--skel-width': `${share}%`,
          } as CSSProperties

          if (shape === 'tiles') {
            return (
              <div key={index} className={s.panelSkelTile} style={itemStyle}>
                <span className={cls(s.skeleton, s.panelSkelTileThumb)} />
                <span className={cls(s.skeleton, s.panelSkelTileCaption)} />
              </div>
            )
          }

          if (shape === 'fields') {
            return (
              <div key={index} className={s.panelSkelField} style={itemStyle}>
                <span className={cls(s.skeleton, s.panelSkelFieldLabel)} />
                <span className={cls(s.skeleton, s.panelSkelFieldControl)} />
              </div>
            )
          }

          return (
            <div key={index} className={s.panelSkelRow} style={itemStyle}>
              {lead && <span className={cls(s.skeleton, s.panelSkelLead)} />}
              <span className={s.panelSkelRowCopy}>
                <span className={cls(s.skeleton, s.panelSkelName)} />
                <span className={cls(s.skeleton, s.panelSkelMeta)} />
              </span>
              <span className={cls(s.skeleton, s.panelSkelPill)} />
            </div>
          )
        })}
      </div>
      {showElapsed && (
        <p className={s.panelSkelHint} aria-hidden="true">
          {locale.loadingElapsed(resolvedLabel, seconds)}
        </p>
      )}
    </div>
  )
}
