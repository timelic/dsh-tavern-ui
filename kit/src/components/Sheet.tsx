import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Portal } from '../overlay/Portal'
import { nextOverlayId, pushOverlay, isTopOverlay } from '../overlay/OverlayStack'
import { useFocusTrap } from '../overlay/FocusTrap'
import { useAnimatedPresence } from '../hooks/useAnimatedPresence'
import { cls } from '../utils'
import s from './Sheet.module.css'
export type SheetProps = {
  open: boolean
  onClose: () => void
  side?: 'bottom' | 'right' | 'left'
  title?: ReactNode
  description?: ReactNode
  footer?: ReactNode
  closeLabel?: string
  closable?: boolean
  children?: ReactNode
  className?: string
}
export function Sheet({
  open,
  onClose,
  side = 'bottom',
  title,
  description,
  footer,
  closeLabel = 'Close',
  closable = true,
  children,
  className,
}: SheetProps) {
  const panel = useRef<HTMLDivElement>(null),
    closeRef = useRef(onClose),
    overlayId = useRef<string | null>(null)
  closeRef.current = onClose
  if (!overlayId.current) overlayId.current = nextOverlayId('dt-sheet')
  const titleId = useId(),
    descId = useId()
  const { present, closing, onAnimationEnd } = useAnimatedPresence(open, 190)
  useFocusTrap(open, panel)
  useEffect(() => {
    if (!open) return
    return pushOverlay({
      id: overlayId.current!,
      getNodes: () => [panel.current],
      onClose: () => closeRef.current(),
      closeOnOutside: false,
      closeOnEscape: closable,
    })
  }, [open, closable])
  if (!present) return null
  return (
    <Portal>
      <div
        className={cls(s.backdrop, s[side])}
        data-state={closing ? 'closing' : 'open'}
        aria-hidden={closing || undefined}
        onMouseDown={(e) => {
          if (!closing && closable && e.target === e.currentTarget && isTopOverlay(overlayId.current!)) onClose()
        }}
      >
        <div
          ref={panel}
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          aria-describedby={description ? descId : undefined}
          tabIndex={-1}
          data-state={closing ? 'closing' : 'open'}
          onAnimationEnd={onAnimationEnd}
          className={cls(s.panel, className)}
        >
          {(title || closable) && (
            <header className={s.header}>
              {title && (
                <div id={titleId} className={s.title}>
                  {title}
                </div>
              )}
              {closable && (
                <button type="button" className={s.close} aria-label={closeLabel} onClick={onClose}>
                  ×
                </button>
              )}
            </header>
          )}
          {description && (
            <div id={descId} className={s.description}>
              {description}
            </div>
          )}
          <div className={s.body}>{children}</div>
          {footer && <footer className={s.footer}>{footer}</footer>}
        </div>
      </div>
    </Portal>
  )
}
