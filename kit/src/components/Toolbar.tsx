import type { ReactNode } from 'react'
import { cls } from '../utils'
import s from './Toolbar.module.css'

export type ToolbarProps = {
  leading?: ReactNode
  trailing?: ReactNode
  children?: ReactNode
  wrap?: boolean
  sticky?: boolean
  className?: string
}
export function Toolbar({ leading, trailing, children, wrap = true, sticky, className }: ToolbarProps) {
  return (
    <div className={cls(s.container, sticky && s.sticky, className)}>
      <div className={cls(s.toolbar, wrap && s.wrap)}>
        {leading != null && <div className={s.leading}>{leading}</div>}
        {children}
        {trailing != null && <div className={s.trailing}>{trailing}</div>}
      </div>
    </div>
  )
}
export type FilterBarProps = {
  search?: ReactNode
  filters?: ReactNode
  actions?: ReactNode
  className?: string
}
export function FilterBar({ search, filters, actions, className }: FilterBarProps) {
  return (
    <div className={cls(s.container, className)}>
      <div className={s.filterBar}>
        {search != null && <div className={s.search}>{search}</div>}
        {filters != null && <div className={s.filters}>{filters}</div>}
        {actions != null && <div className={s.actions}>{actions}</div>}
      </div>
    </div>
  )
}
