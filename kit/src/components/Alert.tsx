import { forwardRef, type HTMLAttributes, type ReactNode } from 'react'
import {
  IconCheckCircleFillRegular,
  IconCloseOutlineRegular,
  IconWarningOutlineRegular,
  IconWarningTriangleOutlineRegular,
} from '@seekbuddy/dsh-ui/icons'
import { useTavernLocale } from '../locale'
import { cls } from '../utils'
import s from './Alert.module.css'

export type AlertProps = Omit<HTMLAttributes<HTMLDivElement>, 'title'> & {
  tone?: 'info' | 'success' | 'warning' | 'error'
  title?: ReactNode
  action?: ReactNode
  closable?: boolean
  closeLabel?: string
  onClose?: () => void
  className?: string
  children: ReactNode
}

export const Alert = forwardRef<HTMLDivElement, AlertProps>(function Alert(
  {
    tone = 'info',
    title,
    action,
    closable = false,
    closeLabel,
    onClose,
    className,
    children,
    role,
    ...rest
  },
  ref,
) {
  const locale = useTavernLocale()
  const resolvedCloseLabel = closeLabel ?? locale.closeAlert
  return (
    <div
      ref={ref}
      {...rest}
      className={cls(s.alert, Boolean(title) && s.alertTitled, className)}
      data-tone={tone}
      role={role ?? (tone === 'error' ? 'alert' : 'status')}
    >
      {tone === 'success' && (
        <span className={s.alertIcon} aria-hidden>
          <IconCheckCircleFillRegular size={15} />
        </span>
      )}
      {tone === 'warning' && (
        <span className={s.alertIcon} aria-hidden>
          <IconWarningTriangleOutlineRegular size={15} />
        </span>
      )}
      {tone === 'error' && (
        <span className={s.alertIcon} aria-hidden>
          <IconWarningOutlineRegular size={15} />
        </span>
      )}
      <div className={s.alertBody}>
        {title && <div className={s.alertTitle}>{title}</div>}
        <div className={s.alertContent}>{children}</div>
      </div>
      {action != null && <div className={s.alertAction}>{action}</div>}
      {closable && onClose && (
        <button
          type="button"
          className={s.alertClose}
          aria-label={resolvedCloseLabel}
          onClick={onClose}
        >
          <IconCloseOutlineRegular size={14} />
        </button>
      )}
    </div>
  )
})
