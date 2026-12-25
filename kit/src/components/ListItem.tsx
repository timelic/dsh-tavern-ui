import { forwardRef, type ComponentProps, type MouseEventHandler, type ReactNode, type Ref } from 'react'
import { cls } from '../utils'
import s from './ListItem.module.css'

export type ListItemProps = Omit<ComponentProps<'button'>, 'title' | 'onClick'> & {
  title: string
  description?: ReactNode
  leading?: ReactNode
  meta?: ReactNode
  selected?: boolean
  compact?: boolean
  danger?: boolean
  /** Use "div" when trailing children contain interactive controls (buttons, menus, switches) to avoid nested buttons. */
  as?: 'button' | 'div'
  onClick?: MouseEventHandler<HTMLElement>
  children?: ReactNode
}

export const ListItem = forwardRef<HTMLElement, ListItemProps>(function ListItem(
  {
    title,
    description,
    leading,
    meta,
    selected,
    compact = false,
    danger = false,
    as = 'button',
    onClick,
    children,
    className,
    disabled,
    ...props
  },
  ref,
) {
  const classes = cls(s.item, compact && s.itemCompact, danger && s.itemDanger, className)

  if (as === 'div') {
    return (
      <div
        ref={ref as Ref<HTMLDivElement>}
        data-list-item=""
        data-selected={selected || undefined}
        data-disabled={disabled || undefined}
        className={cls(classes, s.itemSplit)}
      >
        <button
          type="button"
          disabled={disabled}
          onClick={onClick as MouseEventHandler<HTMLButtonElement> | undefined}
          {...props}
          className={s.itemMainBtn}
        >
          {leading != null && <span className={s.itemLeading}>{leading}</span>}
          <span className={s.itemCopy}>
            <span className={s.itemTitle}>{title}</span>
            {description && <span className={s.itemNote}>{description}</span>}
            {meta && <span className={s.itemMeta}>{meta}</span>}
          </span>
        </button>
        {children != null && children !== false && <span className={s.itemTrailing}>{children}</span>}
      </div>
    )
  }

  return (
    <button
      ref={ref as Ref<HTMLButtonElement>}
      type="button"
      data-list-item=""
      disabled={disabled}
      onClick={onClick as MouseEventHandler<HTMLButtonElement> | undefined}
      data-selected={selected || undefined}
      {...props}
      className={classes}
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
})
