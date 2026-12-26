import type { ReactNode } from 'react'
import { Icon, type IconName } from './Icon'
import { cls } from '../utils'
import s from './EmptyState.module.css'
export type EmptyStateProps = {
  icon?: ReactNode | IconName | null
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  compact?: boolean
  className?: string
}
export function EmptyState({ icon, title, description, action, compact, className }: EmptyStateProps) {
  const resolvedIcon = icon === undefined ? (compact ? null : 'inbox') : icon
  return (
    <div className={cls(s.root, className)} data-compact={compact || undefined}>
      {resolvedIcon != null && (
        <div className={s.icon}>{typeof resolvedIcon === 'string' ? <Icon name={resolvedIcon as IconName} size={20} /> : resolvedIcon}</div>
      )}
      <div className={s.title}>{title}</div>
      {description && <div className={s.description}>{description}</div>}
      {action && <div className={s.action}>{action}</div>}
    </div>
  )
}
