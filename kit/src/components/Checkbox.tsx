import { useCallback } from 'react'
import { Checkbox as NativeCheckbox } from '@seekbuddy/dsh-ui'
import { useField } from './Field'
import { useControllableState } from '../hooks/useControllableState'

export type CheckboxProps = {
  /** Visible and accessible label. */
  label: string
  /** Controlled checked state. */
  checked?: boolean
  /** Initial checked state when uncontrolled. */
  defaultChecked?: boolean
  /** Preferred callback fired when the checked state changes. */
  onCheckedChange?: (checked: boolean) => void
  /** @deprecated Use `onCheckedChange` instead. Fallback when `onCheckedChange` is not provided. */
  onChange?: (checked: boolean) => void
  disabled?: boolean
  title?: string
  className?: string
  modalAutofocus?: boolean
  indeterminate?: boolean
}

export function Checkbox({
  label,
  checked,
  defaultChecked = false,
  onCheckedChange,
  onChange,
  disabled,
  title,
  className,
  modalAutofocus,
  indeterminate,
}: CheckboxProps) {
  const field = useField()
  const changeHandler = onCheckedChange ?? onChange
  const handleCheckedChange = useCallback(
    (next: boolean) => {
      changeHandler?.(next)
    },
    [changeHandler],
  )
  const [currentChecked, setCurrentChecked] = useControllableState<boolean>({
    value: checked,
    defaultValue: defaultChecked,
    onChange: handleCheckedChange,
  })

  return (
    <NativeCheckbox
      label={label}
      checked={currentChecked}
      onChange={setCurrentChecked}
      disabled={disabled ?? field?.disabled}
      title={title}
      className={className}
      modalAutofocus={modalAutofocus}
      indeterminate={indeterminate}
    />
  )
}
