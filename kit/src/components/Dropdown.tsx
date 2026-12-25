import { useEffect, useState, type ComponentProps, type ReactNode } from 'react'
import { Menu } from '@seekbuddy/dsh-ui'
import { Button, type ButtonProps } from './Button'
import { Icon } from './Icon'
import { cls, openWithArrow } from '../utils'
import s from '../Tavern.module.css'

export type DropdownProps = Pick<
  ComponentProps<typeof Menu>,
  'items' | 'selectedId' | 'selectedIds' | 'onSelect' | 'align' | 'side' | 'dense' | 'search' | 'maxVisibleRows'
> & {
  label: string
  variant?: ButtonProps['variant']
  size?: ButtonProps['size']
  icon?: ReactNode
  disabled?: boolean
  closeOnSelect?: boolean
  className?: string
}

export function Dropdown({
  label,
  variant = 'outline',
  size = 'md',
  icon,
  disabled,
  closeOnSelect = true,
  onSelect,
  className,
  ...menu
}: DropdownProps) {
  const inactive = disabled || !menu.items?.some((item) => !('type' in item) && !item.disabled)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (inactive) setOpen(false)
  }, [inactive])
  const expanded = open && !inactive
  return (
    <Menu
      {...menu}
      className={cls(s.select, className)}
      portal
      autoFocus
      open={expanded}
      onClose={() => setOpen(false)}
      onSelect={(id) => {
        if (closeOnSelect) setOpen(false)
        onSelect?.(id)
      }}
      anchor={
        <Button
          type="button"
          variant={variant}
          size={size}
          icon={icon}
          className={s.dropdownTrigger}
          disabled={inactive}
          aria-haspopup="menu"
          aria-expanded={expanded}
          onKeyDown={(event) => openWithArrow(event, open, setOpen)}
          onClick={() => setOpen(!open)}
        >
          <span className={s.caption}>{label}</span>
          <Icon name="down" size={14} className={s.chevron} />
        </Button>
      }
    />
  )
}
