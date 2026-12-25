import {
  forwardRef,
  useEffect,
  type ButtonHTMLAttributes,
  type ComponentProps,
  type ReactNode,
} from 'react'
import { Menu } from '@seekbuddy/dsh-ui'
import { Button, type ButtonProps } from './Button'
import { Icon } from './Icon'
import { useControllableState } from '../hooks/useControllableState'
import { cls, openWithArrow } from '../utils'
import shared from '../styles/shared.module.css'
import buttonStyles from './Button.module.css'
import s from './Dropdown.module.css'

export type DropdownProps = Pick<
  ComponentProps<typeof Menu>,
  'items' | 'selectedId' | 'selectedIds' | 'onSelect' | 'align' | 'side' | 'dense' | 'search' | 'maxVisibleRows'
> &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onSelect' | 'type' | 'children'> & {
    label: string
    variant?: ButtonProps['variant']
    size?: ButtonProps['size']
    icon?: ReactNode
    /** Hide visible text and chevron, rendering a square icon-only trigger (e.g. `⋯` more menu). */
    iconOnly?: boolean
    /** Show trailing chevron arrow. Defaults to true (ignored when iconOnly is true). */
    showChevron?: boolean
    open?: boolean
    defaultOpen?: boolean
    onOpenChange?: (open: boolean) => void
    disabled?: boolean
    closeOnSelect?: boolean
    className?: string
  }

export const Dropdown = forwardRef<HTMLButtonElement, DropdownProps>(function Dropdown(
  {
    label,
    variant = 'outline',
    size = 'md',
    icon,
    iconOnly = false,
    showChevron = true,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    disabled,
    closeOnSelect = true,
    items,
    selectedId,
    selectedIds,
    onSelect,
    align,
    side,
    dense,
    search,
    maxVisibleRows,
    className,
    onKeyDown,
    onClick,
    ...rest
  },
  ref,
) {
  const inactive = disabled || !items?.some((item) => !('type' in item) && !item.disabled)
  const [open, setOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  useEffect(() => {
    if (inactive && open) setOpen(false)
  }, [inactive, open, setOpen])
  const expanded = open && !inactive
  return (
    <Menu
      items={items}
      selectedId={selectedId}
      selectedIds={selectedIds}
      align={align}
      side={side}
      dense={dense}
      search={search}
      maxVisibleRows={maxVisibleRows}
      className={cls(shared.menuAnchor, className)}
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
          {...rest}
          ref={ref}
          variant={variant}
          size={size}
          icon={iconOnly ? undefined : icon}
          data-variant={variant}
          data-open={expanded || undefined}
          aria-label={rest['aria-label'] ?? (iconOnly ? label : undefined)}
          title={rest.title ?? (iconOnly ? label : undefined)}
          className={cls(
            s.dropdownTrigger,
            iconOnly && buttonStyles.iconButton,
            iconOnly && (size === 'sm' ? buttonStyles.iconButtonSm : buttonStyles.iconButtonMd),
            iconOnly && variant === 'ghost' && buttonStyles.iconButtonGhost,
          )}
          disabled={inactive}
          aria-haspopup="menu"
          aria-expanded={expanded}
          onKeyDown={(event) => {
            onKeyDown?.(event)
            if (!event.defaultPrevented) openWithArrow(event, open, setOpen)
          }}
          onClick={(event) => {
            onClick?.(event)
            if (!event.defaultPrevented) setOpen(!open)
          }}
        >
          {iconOnly ? (
            icon ?? <Icon name="more" size={size === 'sm' ? 15 : 16} />
          ) : (
            <>
              <span className={s.caption}>{label}</span>
              {showChevron && (
                <Icon name="down" size={14} className={cls(shared.chevron, s.dropdownChevron)} />
              )}
            </>
          )}
        </Button>
      }
    />
  )
})
