import type { AriaAttributes } from 'react'
import { useControllableState } from '../hooks/useControllableState'
import { useFieldControl } from '../hooks/useFieldControl'
import { cls } from '../utils'
import s from './Switch.module.css'

export type SwitchProps = AriaAttributes & {
  label?: string
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  onChange?: (checked: boolean) => void
  disabled?: boolean
  size?: 'sm' | 'md'
  id?: string
  title?: string
  className?: string
  autoFocus?: boolean
  describedBy?: string
}
/**
 * 即时生效的功能开关（启用/禁用、开/关状态）。
 * 批量多选或随表单一起提交的勾选请改用 `Checkbox`。
 */
export function Switch({
  label,
  checked,
  defaultChecked = false,
  onCheckedChange,
  onChange,
  disabled,
  size = 'md',
  id,
  title,
  className,
  autoFocus,
  describedBy,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  'aria-describedby': ariaDescribedBy,
  'aria-invalid': ariaInvalid,
  'aria-required': required,
  ...ariaProps
}: SwitchProps) {
  const field = useFieldControl({
    id,
    disabled,
    label,
    describedBy,
    'aria-label': ariaLabel,
    'aria-labelledby': labelledBy,
    'aria-describedby': ariaDescribedBy,
    'aria-invalid': ariaInvalid,
    'aria-required': required,
  })
  const [current, setCurrent] = useControllableState({
    value: checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange ?? onChange,
  })
  return (
    <input
      {...ariaProps}
      {...field.controlProps}
      type="checkbox"
      role="switch"
      checked={current}
      aria-checked={current}
      disabled={field.disabled}
      title={title}
      autoFocus={autoFocus}
      className={cls(s.switch, s[size], className)}
      onChange={(event) => setCurrent(event.target.checked)}
    />
  )
}
