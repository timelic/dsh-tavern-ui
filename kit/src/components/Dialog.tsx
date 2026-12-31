import { useEffect, useId, useRef, type ReactNode } from 'react'
import { Portal } from '../overlay/Portal'
import { nextOverlayId, pushOverlay, isTopOverlay } from '../overlay/OverlayStack'
import { useFocusTrap } from '../overlay/FocusTrap'
import { useAnimatedPresence } from '../hooks/useAnimatedPresence'
import { cls } from '../utils'
import s from './Dialog.module.css'

export type DialogProps = {
  open: boolean
  onClose: () => void
  title?: ReactNode
  description?: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'full'
  tone?: 'default' | 'warning' | 'danger'
  closeLabel?: string
  closable?: boolean
  footer?: ReactNode
  children?: ReactNode
  className?: string
}
export function Dialog({
  open,
  onClose,
  title,
  description,
  size = 'md',
  tone = 'default',
  closeLabel = 'Close',
  closable = true,
  footer,
  children,
  className,
}: DialogProps) {
  const panel = useRef<HTMLDivElement>(null)
  const overlayId = useRef<string | null>(null)
  if (!overlayId.current) overlayId.current = nextOverlayId('dt-dialog')
  const closeRef = useRef(onClose)
  closeRef.current = onClose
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
        className={s.backdrop}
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
          className={cls(s.panel, s[size], s[tone], className)}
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
          {children != null && <div className={s.body}>{children}</div>}
          {footer != null && <footer className={s.footer}>{footer}</footer>}
        </div>
      </div>
    </Portal>
  )
}
