import {
  forwardRef,
  useLayoutEffect,
  useRef,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react'
import { Icon } from './Icon'
import { useControllableState } from '../hooks/useControllableState'
import { useFieldControl } from '../hooks/useFieldControl'
import { useTavernLocale } from '../locale'
import { cls, mergeRefs } from '../utils'
import s from './Input.module.css'

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> & {
  inputClassName?: string
  icon?: ReactNode
  size?: 'sm' | 'md'
  error?: boolean
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    className,
    inputClassName,
    icon,
    size = 'md',
    error = false,
    id,
    disabled,
    'aria-label': ariaLabel,
    'aria-labelledby': labelledBy,
    'aria-describedby': describedBy,
    'aria-invalid': ariaInvalid,
    'aria-required': required,
    ...props
  },
  ref,
) {
  const field = useFieldControl({
    id,
    disabled,
    invalid: error,
    'aria-label': ariaLabel,
    'aria-labelledby': labelledBy,
    'aria-describedby': describedBy,
    'aria-invalid': ariaInvalid,
    'aria-required': required,
  })
  return (
    <span
      className={cls(s.inputWrap, size === 'sm' && s.sm, className)}
      data-dt-input="true"
      data-invalid={field.invalid || undefined}
      data-disabled={field.disabled || undefined}
    >
      {icon && <span className={s.icon}>{icon}</span>}
      <input
        {...props}
        {...field.controlProps}
        ref={ref}
        disabled={field.disabled}
        className={cls(s.input, inputClassName)}
      />
    </span>
  )
})

/** Keep native mobile pickers, optgroups and form events on the same field tokens. */
export type NativeSelectProps = SelectHTMLAttributes<HTMLSelectElement>

export const NativeSelect = forwardRef<HTMLSelectElement, NativeSelectProps>(function NativeSelect(
  { className, disabled, id, ...props },
  ref,
) {
  const field = useFieldControl({
    id,
    disabled,
    'aria-label': props['aria-label'],
    'aria-labelledby': props['aria-labelledby'],
    'aria-describedby': props['aria-describedby'],
    'aria-invalid': props['aria-invalid'],
    'aria-required': props['aria-required'],
  })
  return (
    <select
      {...props}
      {...field.controlProps}
      ref={ref}
      disabled={field.disabled}
      data-disabled={field.disabled || undefined}
      data-invalid={field.invalid || undefined}
      className={cls(s.inputWrap, s.nativeSelect, className)}
    />
  )
})

export type SearchInputProps = Omit<InputProps, 'type'> & {
  label?: string
  clearLabel?: string
  onClear?: () => void
}
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  {
    label,
    icon,
    size = 'md',
    inputClassName,
    clearLabel,
    onClear,
    className,
    value,
    defaultValue,
    onChange,
    disabled,
    readOnly,
    id,
    placeholder,
    error = false,
    'aria-label': ariaLabel,
    'aria-labelledby': labelledBy,
    'aria-describedby': describedBy,
    'aria-invalid': ariaInvalid,
    'aria-required': required,
    ...props
  },
  ref,
) {
  const locale = useTavernLocale()
  const innerRef = useRef<HTMLInputElement | null>(null)
  const [text, setText] = useControllableState<string>({
    value: value !== undefined ? String(value) : undefined,
    defaultValue: () => String(defaultValue ?? ''),
  })
  const field = useFieldControl({
    id,
    disabled,
    label,
    invalid: error,
    'aria-label': ariaLabel,
    'aria-labelledby': labelledBy,
    'aria-describedby': describedBy,
    'aria-invalid': ariaInvalid,
    'aria-required': required,
  })
  function handleClear() {
    if (onClear) {
      onClear()
      if (value === undefined && innerRef.current) innerRef.current.value = ''
    } else if (innerRef.current) {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
      setter?.call(innerRef.current, '')
      innerRef.current.dispatchEvent(new Event('input', { bubbles: true }))
    }
    setText('')
    innerRef.current?.focus({ preventScroll: true })
  }
  return (
    <span
      className={cls(s.inputWrap, s.searchWrap, size === 'sm' && s.sm, className)}
      data-invalid={field.invalid || undefined}
      data-disabled={field.disabled || undefined}
    >
      <span className={s.icon}>{icon ?? <Icon name="search" size={14} />}</span>
      <input
        {...props}
        {...field.controlProps}
        ref={mergeRefs(innerRef, ref)}
        type="search"
        className={cls(s.input, inputClassName)}
        placeholder={placeholder ?? label}
        disabled={field.disabled}
        readOnly={readOnly}
        value={value}
        defaultValue={defaultValue}
        onChange={(event) => {
          setText(event.target.value)
          onChange?.(event)
        }}
      />
      {text.length > 0 && !field.disabled && !readOnly && (
        <button
          type="button"
          className={s.searchClear}
          aria-label={clearLabel ?? locale.clear}
          onMouseDown={(event) => event.preventDefault()}
          onClick={handleClear}
        >
          <Icon name="closeCircle" size={14} />
        </button>
      )}
    </span>
  )
})

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  autoSize?: boolean
  showCount?: boolean
  error?: boolean
}
function resizeTextarea(element: HTMLTextAreaElement) {
  element.style.height = 'auto'
  const style = getComputedStyle(element)
  const border = parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth)
  const padding = parseFloat(style.paddingTop) + parseFloat(style.paddingBottom)
  const height =
    style.boxSizing === 'border-box' ? element.scrollHeight + border : element.scrollHeight - padding
  element.style.height = `${Math.min(height, 240)}px`
  element.style.overflowY = element.scrollHeight + border > 240 ? 'auto' : 'hidden'
}
export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  {
    autoSize = false,
    showCount = false,
    error = false,
    className,
    value,
    defaultValue,
    maxLength,
    onChange,
    id,
    disabled,
    'aria-label': ariaLabel,
    'aria-labelledby': labelledBy,
    'aria-describedby': describedBy,
    'aria-invalid': ariaInvalid,
    'aria-required': required,
    ...props
  },
  ref,
) {
  const innerRef = useRef<HTMLTextAreaElement | null>(null)
  const wasAutoSize = useRef(false)
  const [text, setText] = useControllableState<string>({
    value: value !== undefined ? String(value) : undefined,
    defaultValue: () => String(defaultValue ?? ''),
  })
  const field = useFieldControl({
    id,
    disabled,
    invalid: error,
    'aria-label': ariaLabel,
    'aria-labelledby': labelledBy,
    'aria-describedby': describedBy,
    'aria-invalid': ariaInvalid,
    'aria-required': required,
  })
  useLayoutEffect(() => {
    const node = innerRef.current
    if (!node) return
    if (autoSize) resizeTextarea(node)
    else if (wasAutoSize.current) {
      node.style.height = ''
      node.style.overflowY = ''
    }
    wasAutoSize.current = autoSize
  }, [autoSize, text])
  const element = (
    <textarea
      rows={4}
      {...props}
      {...field.controlProps}
      ref={mergeRefs(innerRef, ref)}
      maxLength={maxLength}
      disabled={field.disabled}
      value={value}
      defaultValue={defaultValue}
      onChange={(event) => {
        if (autoSize) resizeTextarea(event.currentTarget)
        setText(event.target.value)
        onChange?.(event)
      }}
      className={cls(s.field, autoSize && s.fieldAutoSize, !showCount && className)}
    />
  )
  if (!showCount) return element
  return (
    <div className={cls(s.textareaWrap, className)}>
      {element}
      <span className={s.textareaCount} aria-live="polite">
        {maxLength !== undefined ? `${text.length} / ${maxLength}` : text.length}
      </span>
    </div>
  )
})
