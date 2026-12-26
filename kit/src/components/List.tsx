import type { HTMLAttributes, ReactNode } from 'react'
import { cls } from '../utils'
import s from './List.module.css'

export type ListProps = HTMLAttributes<HTMLDivElement> & {
  /** Draw hairline dividers between rows. Defaults to false (DSH clean hover-row rhythm). */
  divided?: boolean
  variant?: 'plain' | 'card'
  children?: ReactNode
}

export function List({ divided = false, variant = 'plain', className, children, ...props }: ListProps) {
  return (
    <div
      role="list"
      {...props}
      className={cls(s.list, divided ? s.divided : s.spaced, variant === 'card' && s.card, className)}
    >
      {children}
    </div>
  )
}

export type ListRowProps = HTMLAttributes<HTMLDivElement> & {
  children?: ReactNode
}

export function ListRow({ className, children, ...props }: ListRowProps) {
  return (
    <div role="listitem" {...props} className={cls(s.row, className)}>
      {children}
    </div>
  )
}
