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
    <button
      {...ariaProps}
      {...field.controlProps}
      type="button"
      role="switch"
      aria-checked={current}
      disabled={field.disabled}
      title={title}
      autoFocus={autoFocus}
      className={cls(s.switch, s[size], className)}
      onClick={() => setCurrent(!current)}
    >
      <span className={s.thumb} />
    </button>
  )
}
