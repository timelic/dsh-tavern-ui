import { useCallback } from 'react'
import { Switch as NativeSwitch } from '@seekbuddy/dsh-ui'
import { useField } from './Field'
import { useControllableState } from '../hooks/useControllableState'
import { mergeIds } from '../utils'

export type SwitchProps = {
  /** Localized accessible name, required for screen readers. */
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
  title,
  className,
  autoFocus,
  describedBy,
}: SwitchProps) {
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
    <NativeSwitch
      label={label}
      checked={currentChecked}
      onChange={setCurrentChecked}
      disabled={disabled ?? field?.disabled}
      title={title}
      className={className}
      autoFocus={autoFocus}
      describedBy={mergeIds(describedBy, field?.describedBy)}
    />
  )
}
