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

/** 统一单行工具栏。搜索页推荐 `<Toolbar wrap={false} leading={<SearchInput />} trailing={...} />`。 */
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
