import { useRef, type ButtonHTMLAttributes, type KeyboardEvent, type ReactNode } from 'react'
import { useControllableState } from '../hooks/useControllableState'
import { cls } from '../utils'
import s from './Segmented.module.css'
export type SegmentedOption = {
  value: string
  label: ReactNode
  icon?: ReactNode
  disabled?: boolean
  buttonProps?: Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'children' | 'onClick' | 'type' | 'role' | 'disabled' | 'tabIndex'
  >
}
export type SegmentedProps = {
  options: readonly SegmentedOption[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  onValueChange?: (value: string) => void
  size?: 'sm' | 'md'
  fullWidth?: boolean
  disabled?: boolean
  'aria-label'?: string
  className?: string
}
/**
 * 分段单选切换器：用于 2–4 个高频、同级、短标签的模式或视图切换。
 * 默认按内容宽度包裹；传入 `fullWidth` 时占满整行并均分各选项。
 * 选项 ≥ 4 个或设置行枚举选值请改用 `Select`。
 */
export function Segmented({
  options,
  value,
  defaultValue,
  onChange,
  onValueChange,
  size = 'md',
  fullWidth,
  disabled,
  'aria-label': label,
  className,
}: SegmentedProps) {
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue: defaultValue ?? options.find((o) => !o.disabled)?.value ?? '',
    onChange: (next) => {
      onChange?.(next)
      onValueChange?.(next)
    },
  })
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const enabled = options.map((o, i) => (!o.disabled && !disabled ? i : -1)).filter((i) => i >= 0)
    if (!enabled.length) return
    const pos = enabled.indexOf(index)
    let next: number
    if (event.key === 'Home') next = enabled[0]
    else if (event.key === 'End') next = enabled[enabled.length - 1]
    else if (event.key === 'ArrowRight' || event.key === 'ArrowDown')
      next = enabled[(pos + 1) % enabled.length]
    else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp')
      next = enabled[(pos - 1 + enabled.length) % enabled.length]
    else return
    event.preventDefault()
    setCurrent(options[next].value)
    refs.current[next]?.focus()
  }
  const stop = options.findIndex((o) => o.value === current && !o.disabled)
  const tabStop = stop < 0 ? options.findIndex((o) => !o.disabled) : stop
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cls(s.root, className)}
      data-size={size}
      data-full-width={fullWidth || undefined}
    >
      {options.map((option, i) => (
        <button
          {...option.buttonProps}
          key={option.value}
          ref={(node) => {
            refs.current[i] = node
          }}
          type="button"
          role="radio"
          aria-checked={current === option.value}
          tabIndex={i === tabStop ? 0 : -1}
          disabled={disabled || option.disabled}
          className={cls(s.option, option.buttonProps?.className)}
          onClick={() => setCurrent(option.value)}
          onKeyDown={(event) => {
            option.buttonProps?.onKeyDown?.(event)
            if (!event.defaultPrevented) navigate(event, i)
          }}
        >
          {option.icon}
          {option.label}
        </button>
      ))}
    </div>
  )
}
