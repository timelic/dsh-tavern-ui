import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { Spinner } from './Spinner'
import { Icon, type IconName } from './Icon'
import { Tooltip } from './Tooltip'
import { cls } from '../utils'
import s from './Button.module.css'

export type ButtonVariant = 'primary' | 'secondary' | 'soft' | 'ghost' | 'outline' | 'toolbar'
export type ButtonSize = 'md' | 'sm'
export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant
  size?: ButtonSize
  icon?: ReactNode
  loading?: boolean
  danger?: boolean
  block?: boolean
  pill?: boolean
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'outline',
    size = 'md',
    loading = false,
    danger = false,
    block = false,
    pill = false,
    disabled,
    icon,
    className,
    children,
    type = 'button',
    ...props
  },
  ref,
) {
  return (
    <button
      {...props}
      ref={ref}
      type={type}
      className={cls(
        s.button,
        s[variant],
        s[size],
        danger && s.danger,
        block && s.block,
        pill && s.pill,
        className,
      )}
      disabled={disabled || loading}
      aria-busy={loading || props['aria-busy']}
    >
      {loading ? <Spinner size={size} /> : icon}
      {children}
    </button>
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
      {...props}
      ref={ref}
      variant={variant}
      size={size}
      disabled={disabled}
      loading={loading}
      className={cls(s.iconButton, className)}
      aria-label={label}
      icon={<Icon name={name} />}
    />
  )
  return tooltip ? (
    <Tooltip label={label} side="top" disabled={disabled || loading}>
      {button}
    </Tooltip>
  ) : (
    button
  )
})
