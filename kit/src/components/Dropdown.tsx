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
  /** Hide visible text and chevron, rendering a square icon-only trigger (e.g. `⋯` more menu). */
  iconOnly?: boolean
  /** Show trailing chevron arrow. Defaults to true (ignored when iconOnly is true). */
  showChevron?: boolean
  disabled?: boolean
  closeOnSelect?: boolean
  className?: string
}

export function Dropdown({
  label,
  variant = 'outline',
  size = 'md',
  icon,
  iconOnly = false,
  showChevron = true,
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
          icon={iconOnly ? undefined : icon}
          data-variant={variant}
          aria-label={iconOnly ? label : undefined}
          title={iconOnly ? label : undefined}
          className={cls(
            s.dropdownTrigger,
            iconOnly && s.iconButton,
            iconOnly && (size === 'sm' ? s.iconButtonSm : s.iconButtonMd),
            iconOnly && variant === 'ghost' && s.iconButtonGhost,
          )}
          disabled={inactive}
          aria-haspopup="menu"
          aria-expanded={expanded}
          onKeyDown={(event) => openWithArrow(event, open, setOpen)}
          onClick={() => setOpen(!open)}
        >
          {iconOnly ? (
            icon ?? <Icon name="more" size={size === 'sm' ? 15 : 16} />
          ) : (
            <>
              <span className={s.caption}>{label}</span>
              {showChevron && <Icon name="down" size={14} className={s.chevron} />}
            </>
          )}
        </Button>
      }
    />
  )
}
