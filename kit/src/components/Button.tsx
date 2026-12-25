import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Button as NativeButton, Tooltip } from '@seekbuddy/dsh-ui'
import { Spinner } from '@seekbuddy/dsh-ui/seekbuddy/spinner'
import { Icon, type IconName } from './Icon'
import { cls } from '../utils'
import s from './Button.module.css'

export type ButtonVariant = 'primary' | 'ghost' | 'outline' | 'toolbar'
export type ButtonSize = 'md' | 'sm'

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: ReactNode
  loading?: boolean
  danger?: boolean
  block?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { loading = false, danger = false, block = false, disabled, icon, className, ...props },
  ref,
) {
  return (
    <NativeButton
      ref={ref}
      {...props}
      className={cls(s.button, danger && s.danger, block && s.block, className)}
      disabled={disabled || loading}
      aria-busy={loading || props['aria-busy']}
      icon={loading ? <Spinner /> : icon}
    />
  )
})

export type IconButtonProps = Omit<ButtonProps, 'icon' | 'children' | 'name' | 'block'> & {
  name: IconName
  label: string
  tooltip?: boolean
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, name, variant = 'ghost', size = 'md', tooltip = true, className, disabled, loading, ...props },
  ref,
) {
  const button = (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      disabled={disabled}
      loading={loading}
      {...props}
      className={cls(
        s.iconButton,
        size === 'sm' ? s.iconButtonSm : s.iconButtonMd,
        variant === 'ghost' && !props.danger && s.iconButtonGhost,
        className,
      )}
      aria-label={label}
      icon={<Icon name={name} />}
    />
  )
  if (!tooltip) return button
  return (
    <Tooltip label={label} side="top" portal disabled={disabled || loading}>
      {button}
    </Tooltip>
  )
})
