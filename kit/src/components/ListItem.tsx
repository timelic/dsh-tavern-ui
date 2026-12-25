import type { ComponentProps, ReactNode } from 'react'
import { cls } from '../utils'
import s from '../Tavern.module.css'

export type ListItemProps = Omit<ComponentProps<'button'>, 'title'> & {
  title: string
  description?: ReactNode
  leading?: ReactNode
  meta?: ReactNode
  selected?: boolean
  compact?: boolean
  danger?: boolean
  children?: ReactNode
}

export function ListItem({
  title,
  description,
  leading,
  meta,
  selected,
  compact = false,
  danger = false,
  children,
  className,
  ...props
}: ListItemProps) {
  return (
    <button
      type="button"
      data-selected={selected || undefined}
      {...props}
      className={cls(s.item, compact && s.itemCompact, danger && s.itemDanger, className)}
    >
      {leading != null && <span className={s.itemLeading}>{leading}</span>}
      <span className={s.itemCopy}>
        <span className={s.itemTitle}>{title}</span>
        {description && <span className={s.itemNote}>{description}</span>}
        {meta && <span className={s.itemMeta}>{meta}</span>}
      </span>
      {children != null && children !== false && <span className={s.itemTrailing}>{children}</span>}
    </button>
  )
}
