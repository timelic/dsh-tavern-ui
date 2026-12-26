import { forwardRef, type HTMLAttributes, type ReactNode } from 'react'
import { Icon } from './Icon'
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

/**
 * 提示横幅：仅用于警告、错误、阻塞性风险或操作结果反馈。
 * 常规功能解释请收入 `HelpTip`（`?`）或一行弱化 `Text(variant="caption")`，不要用 `Alert` 堆砌普通说明。
 */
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
      <span className={s.alertIcon} aria-hidden="true">
        <Icon name={tone} size={15} />
      </span>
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
          <Icon name="close" size={14} />
        </button>
      )}
    </div>
  )
})
