import { useLayoutEffect, useRef, type AriaAttributes, type ReactNode } from 'react'
import { useControllableState } from '../hooks/useControllableState'
import { useFieldControl } from '../hooks/useFieldControl'
import { Icon } from './Icon'
import { cls } from '../utils'
import s from './Checkbox.module.css'

export type CheckboxProps = AriaAttributes & {
  label?: ReactNode
  checked?: boolean
  defaultChecked?: boolean
  onCheckedChange?: (checked: boolean) => void
  onChange?: (checked: boolean) => void
  disabled?: boolean
  id?: string
  title?: string
  className?: string
  modalAutofocus?: boolean
  indeterminate?: boolean
}
/**
 * 复选框：用于列表批量多选，或随表单一起提交的布尔勾选项。
 * 即时生效的功能开关请改用 `Switch`。
 */
export function Checkbox({
  label,
  checked,
  defaultChecked = false,
  onCheckedChange,
  onChange,
  disabled,
  id,
  title,
  className,
  modalAutofocus,
  indeterminate = false,
  'aria-label': ariaLabel,
  'aria-labelledby': labelledBy,
  'aria-describedby': describedBy,
  'aria-invalid': ariaInvalid,
  'aria-required': required,
  ...ariaProps
}: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const field = useFieldControl({
    id,
    disabled,
    label: typeof label === 'string' ? label : undefined,
    'aria-label': ariaLabel,
    'aria-labelledby': labelledBy,
    'aria-describedby': describedBy,
    'aria-invalid': ariaInvalid,
    'aria-required': required,
  })
  const [current, setCurrent] = useControllableState({
    value: checked,
    defaultValue: defaultChecked,
    onChange: onCheckedChange ?? onChange,
  })
  useLayoutEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate
  }, [indeterminate, current])
  return (
    <label className={cls(s.checkbox, className)} data-disabled={field.disabled || undefined} title={title}>
      <span className={s.control}>
        <input
          {...ariaProps}
          {...field.controlProps}
          ref={inputRef}
          type="checkbox"
          checked={current}
          disabled={field.disabled}
          autoFocus={modalAutofocus}
          onChange={(event) => {
            setCurrent(event.target.checked)
            event.currentTarget.indeterminate = indeterminate
          }}
          className={s.input}
        />
        <span className={s.box} aria-hidden="true">
          {indeterminate ? <Icon name="minus" size={14} /> : current ? <Icon name="check" size={14} /> : null}
        </span>
      </span>
      {label != null && <span>{label}</span>}
    </label>
  )
}
