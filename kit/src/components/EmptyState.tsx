import type { ReactNode } from 'react'
import { Icon, type IconName } from './Icon'
import { cls } from '../utils'
import s from './EmptyState.module.css'
export type EmptyStateProps = {
  icon?: ReactNode | IconName
  title: ReactNode
  description?: ReactNode
  action?: ReactNode
  compact?: boolean
  className?: string
}
export function EmptyState({ icon, title, description, action, compact, className }: EmptyStateProps) {
  return (
    <div className={cls(s.root, className)} data-compact={compact || undefined}>
      {icon && (
        <div className={s.icon}>{typeof icon === 'string' ? <Icon name={icon} size={24} /> : icon}</div>
      )}
      <div className={s.title}>{title}</div>
      {description && <div className={s.description}>{description}</div>}
      {action && <div className={s.action}>{action}</div>}
    </div>
  )
}
