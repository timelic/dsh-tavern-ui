import { forwardRef, useRef, useState, type ComponentProps } from 'react'
import { Input } from '@seekbuddy/dsh-ui'
import { IconCloseFillRegular } from '@seekbuddy/dsh-ui/icons'
import { Icon } from './Icon'
import { cls, mergeRefs } from '../utils'
import s from '../Tavern.module.css'

export type SearchInputProps = Omit<ComponentProps<typeof Input>, 'type' | 'icon' | 'size'> & {
  label: string
  size?: 'sm' | 'md'
  clearLabel?: string
  onClear?: () => void
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  {
    label,
    size = 'md',
    clearLabel = '清除',
    onClear,
    className,
    value,
    defaultValue,
    onChange,
    disabled,
    readOnly,
    ...props
  },
  ref,
) {
  const innerRef = useRef<HTMLInputElement | null>(null)
  const [uncontrolled, setUncontrolled] = useState(() => String(defaultValue ?? ''))
  const controlled = value !== undefined
  const text = controlled ? String(value) : uncontrolled
  const showClear = text.length > 0 && !disabled && !readOnly

  function handleClear() {
    if (onClear) {
      onClear()
    } else if (innerRef.current) {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
      setter?.call(innerRef.current, '')
      innerRef.current.dispatchEvent(new Event('input', { bubbles: true }))
    }
    if (!controlled) setUncontrolled('')
    innerRef.current?.focus({ preventScroll: true })
  }

  return (
    <span
      className={cls(s.searchWrap, size === 'sm' && s.searchWrapSm, className)}
      data-disabled={disabled || undefined}
    >
      <Input
        ref={mergeRefs(innerRef, ref)}
        type="search"
        aria-label={label}
        placeholder={label}
        disabled={disabled}
        readOnly={readOnly}
        value={value}
        defaultValue={defaultValue}
        onChange={(event) => {
          if (!controlled) setUncontrolled(event.target.value)
          onChange?.(event)
        }}
        {...props}
        className={s.searchInput}
        icon={<Icon name="search" size={14} />}
      />
      {showClear && (
        <button
          type="button"
          className={s.searchClear}
          aria-label={clearLabel}
          onMouseDown={(event) => event.preventDefault()}
          onClick={handleClear}
        >
          <IconCloseFillRegular size={14} />
        </button>
      )}
    </span>
  )
})

export type TextareaProps = ComponentProps<'textarea'> & {
  autoSize?: boolean
  showCount?: boolean
  error?: boolean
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
    'aria-invalid': ariaInvalid,
    ...props
  },
  ref,
) {
  const [uncontrolled, setUncontrolled] = useState(() => String(defaultValue ?? ''))
  const controlled = value !== undefined
  const length = controlled ? String(value).length : uncontrolled.length
  const invalid = ariaInvalid ?? (error || undefined)

  const element = (
    <textarea
      ref={ref}
      rows={4}
      maxLength={maxLength}
      value={value}
      defaultValue={defaultValue}
      aria-invalid={invalid}
      onChange={(event) => {
        if (!controlled) setUncontrolled(event.target.value)
        onChange?.(event)
      }}
      {...props}
      className={cls(s.field, autoSize && s.fieldAutoSize, !showCount && className)}
    />
  )

  if (!showCount) return element

  return (
    <div className={cls(s.textareaWrap, className)}>
      {element}
      <span className={s.textareaCount} aria-live="polite">
        {maxLength !== undefined ? `${length} / ${maxLength}` : length}
      </span>
    </div>
  )
})
