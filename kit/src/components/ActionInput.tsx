import {
  forwardRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { Button, type ButtonVariant } from './Button'
import { Input, type InputProps } from './Input'
import { useControllableState } from '../hooks/useControllableState'
import { cls, isComposingEvent } from '../utils'
import s from './ActionInput.module.css'

export type ActionInputProps = Omit<
  InputProps,
  'value' | 'defaultValue' | 'onChange' | 'onSubmit' | 'children'
> & {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  /** 提交按钮文案，例如「安装」「添加」。 */
  actionLabel: ReactNode
  /** 提交按钮变体，默认 `primary`。 */
  actionVariant?: ButtonVariant
  actionIcon?: ReactNode
  /** 点击按钮或按回车时触发，传入 trim 后的文本。返回 `false` 可阻止 `clearOnAction` 清空。 */
  onAction: (value: string) => void | boolean | Promise<void | boolean>
  /** 允许空文本时也能提交，默认 `false`（空文本时自动禁用按钮）。 */
  allowEmpty?: boolean
  /** 提交成功后自动清空输入框，默认 `false`。 */
  clearOnAction?: boolean
  /** 外部控制的提交中状态。 */
  loading?: boolean
  /** 输入框无障碍标签（缺省时回退到 placeholder）。 */
  label?: string
  /** 提交按钮的测试或辅助属性。 */
  actionTestId?: string
}

/**
 * 常驻输入框 + 同行等高主动作按钮组合（例如：输入插件地址并安装、输入提供商 ID 并添加）。
 * 统一 32px（md）/ 28px（sm）对齐与回车提交，替代各页面手写 `Stack`/`Inline` 拼接。
 * 若需“默认折叠为按钮、点击后展开输入”，请使用 `InlineAdd`。
 */
export const ActionInput = forwardRef<HTMLInputElement, ActionInputProps>(function ActionInput(
  {
    value,
    defaultValue = '',
    onChange,
    actionLabel,
    actionVariant = 'primary',
    actionIcon,
    onAction,
    allowEmpty = false,
    clearOnAction = false,
    loading = false,
    disabled = false,
    size = 'md',
    label,
    placeholder,
    className,
    actionTestId,
    onKeyDown,
    'aria-label': ariaLabel,
    ...rest
  },
  ref,
) {
  const [current, setCurrent] = useControllableState<string>({
    value,
    defaultValue,
    onChange,
  })
  const [submitting, setSubmitting] = useState(false)
  const isBusy = loading || submitting
  const trimmed = current.trim()
  const canSubmit = !disabled && !isBusy && (allowEmpty || trimmed.length > 0)

  async function submit() {
    if (!canSubmit) return
    setSubmitting(true)
    try {
      const result = await onAction(allowEmpty ? current : trimmed)
      if (clearOnAction && result !== false) setCurrent('')
    } finally {
      setSubmitting(false)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    onKeyDown?.(event)
    if (event.defaultPrevented || isComposingEvent(event)) return
    if (event.key === 'Enter') {
      event.preventDefault()
      void submit()
    }
  }

  return (
    <div className={cls(s.root, className)}>
      <Input
        {...rest}
        ref={ref}
        className={s.input}
        size={size}
        value={current}
        placeholder={placeholder}
        aria-label={ariaLabel ?? label ?? placeholder}
        disabled={disabled || isBusy}
        onChange={(event) => setCurrent(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      <Button
        variant={actionVariant}
        size={size}
        icon={actionIcon}
        loading={isBusy}
        disabled={!canSubmit}
        className={s.action}
        data-testid={actionTestId}
        onClick={() => void submit()}
      >
        {actionLabel}
      </Button>
    </div>
  )
})
