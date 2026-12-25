import type { ReactNode } from 'react'
import { cls } from '../utils'
import s from './Badge.module.css'

export type BadgeProps = {
  tone?: 'neutral' | 'accent' | 'success' | 'warning' | 'error'
  size?: 'sm' | 'md'
  dot?: boolean
  className?: string
  children?: ReactNode
  title?: string
}

export function Badge({
  tone = 'neutral',
  size = 'md',
  dot = false,
  className,
  children,
  title,
}: BadgeProps) {
  return (
    <span className={cls(s.badge, s[tone], s[size], className)} title={title}>
      {dot && <span className={s.dot} aria-hidden="true" />}
      {children}
    </span>
  )
}
