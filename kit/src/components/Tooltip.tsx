import { cloneElement, useEffect, useId, useRef, useState, type ReactElement, type ReactNode } from 'react'
import { mergeIds } from '../utils'
import { Portal } from '../overlay/Portal'
import { useFloating } from '../hooks/useFloating'
import s from './Tooltip.module.css'
export type TooltipProps = {
  label: ReactNode
  side?: 'top' | 'bottom' | 'left' | 'right'
  disabled?: boolean
  delayMs?: number
  children: ReactElement<{ 'aria-describedby'?: string }>
}
export function Tooltip({ label, side = 'top', disabled = false, delayMs = 400, children }: TooltipProps) {
  const [open, setOpen] = useState(false),
    anchor = useRef<HTMLSpanElement>(null),
    floating = useRef<HTMLDivElement>(null),
    timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined),
    touch = useRef(false),
    id = useId()
  const close = () => {
    clearTimeout(timer.current)
    setOpen(false)
  }
  const show = () => {
    if (!disabled) {
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setOpen(true), delayMs)
    }
  }
  useEffect(() => {
    if (disabled) close()
    return () => clearTimeout(timer.current)
  }, [disabled])
  useFloating({
    open: open && !disabled,
    anchorRef: anchor,
    floatingRef: floating,
    side,
    align: 'center',
    gap: 8,
    onClose: close,
    closeOnOutside: false,
  })
  return (
    <>
      <span
        ref={anchor}
        className={s.anchor}
        onPointerDown={(e) => {
          touch.current = e.pointerType === 'touch'
        }}
        onKeyDown={() => {
          touch.current = false
        }}
        onPointerEnter={(e) => {
          if (e.pointerType !== 'touch') show()
        }}
        onPointerLeave={close}
        onFocus={() => {
          if (!touch.current) show()
        }}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) close()
        }}
      >
        {cloneElement(children, {
          'aria-describedby': mergeIds(children.props['aria-describedby'], open && !disabled && id),
        })}
      </span>
      {open && !disabled && (
        <Portal>
          <div id={id} role="tooltip" ref={floating} className={s.tooltip}>
            {label}
          </div>
        </Portal>
      )}
    </>
  )
}
