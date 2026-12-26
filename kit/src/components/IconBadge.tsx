import type { ReactNode } from 'react'
import { Icon, type IconName } from './Icon'
import { cls } from '../utils'
import s from './IconBadge.module.css'

export type IconBadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'error'
export type IconBadgeProps = {
  icon: IconName | ReactNode
  tone?: IconBadgeTone
  size?: 'sm' | 'md'
  className?: string
}

export function IconBadge({ icon, tone = 'accent', size = 'md', className }: IconBadgeProps) {
  return (
    <span className={cls(s.badge, s[tone], s[size], className)} aria-hidden="true">
      {typeof icon === 'string' ? <Icon name={icon as IconName} size={size === 'sm' ? 14 : 16} /> : icon}
    </span>
  )
}
