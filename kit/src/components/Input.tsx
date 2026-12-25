import {
  forwardRef,
  useRef,
  type InputHTMLAttributes,
  type ReactNode,
  type TextareaHTMLAttributes,
} from 'react'
import { Input as NativeInput } from '@seekbuddy/dsh-ui'
import { IconCloseFillRegular } from '@seekbuddy/dsh-ui/icons'
import { Icon } from './Icon'
import { useControllableState } from '../hooks/useControllableState'
import { useFieldControl } from '../hooks/useFieldControl'
import { useTavernLocale } from '../locale'
import { cls, mergeRefs } from '../utils'
import s from './Input.module.css'

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  icon?: ReactNode
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    className,
    id: idProp,
    disabled: disabledProp,
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledByProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
    'aria-required': ariaRequiredProp,
    ...props
  },
  ref,
) {
  const fieldControl = useFieldControl({
    id: idProp,
    disabled: disabledProp,
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledByProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
    'aria-required': ariaRequiredProp,
  })

  return (
    <NativeInput
      ref={ref}
      disabled={fieldControl.disabled}
      {...fieldControl.controlProps}
      {...props}
      className={cls(s.inputWrap, className)}
    />
  )
})

export type SearchInputProps = Omit<InputProps, 'type' | 'icon' | 'size'> & {
  label?: string
  size?: 'sm' | 'md'
  clearLabel?: string
  onClear?: () => void
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  {
    label,
    size = 'md',
    clearLabel,
    onClear,
    className,
    value,
    defaultValue,
    onChange,
    disabled: disabledProp,
    readOnly,
    id: idProp,
    placeholder,
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledByProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
    'aria-required': ariaRequiredProp,
    ...props
  },
  ref,
) {
  const locale = useTavernLocale()
  const resolvedClearLabel = clearLabel ?? locale.clear
  const innerRef = useRef<HTMLInputElement | null>(null)
  const [text, setText] = useControllableState<string>({
    value: value !== undefined ? String(value) : undefined,
    defaultValue: () => String(defaultValue ?? ''),
  })

  const fieldControl = useFieldControl({
    id: idProp,
    disabled: disabledProp,
    label,
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledByProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
    'aria-required': ariaRequiredProp,
  })
  const isDisabled = fieldControl.disabled
  const isInvalid = fieldControl.invalid
  const showClear = text.length > 0 && !isDisabled && !readOnly

  function handleClear() {
    if (onClear) {
      onClear()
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
      className={cls(s.searchWrap, size === 'sm' && s.searchWrapSm, className)}
      data-disabled={isDisabled || undefined}
      data-invalid={isInvalid || undefined}
    >
      <NativeInput
        ref={mergeRefs(innerRef, ref)}
        type="search"
        {...fieldControl.controlProps}
        placeholder={placeholder ?? label}
        disabled={isDisabled}
        readOnly={readOnly}
        value={value}
        defaultValue={defaultValue}
        onChange={(event) => {
          setText(event.target.value)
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
          aria-label={resolvedClearLabel}
          onMouseDown={(event) => event.preventDefault()}
          onClick={handleClear}
        >
          <IconCloseFillRegular size={14} />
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
    id: idProp,
    disabled: disabledProp,
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledByProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
    'aria-required': ariaRequiredProp,
    ...props
  },
  ref,
) {
  const [text, setText] = useControllableState<string>({
    value: value !== undefined ? String(value) : undefined,
    defaultValue: () => String(defaultValue ?? ''),
  })

  const length = text.length
  const fieldControl = useFieldControl({
    id: idProp,
    disabled: disabledProp,
    invalid: error,
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledByProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
    'aria-required': ariaRequiredProp,
  })
  const isInvalid = fieldControl.invalid

  const element = (
    <textarea
      ref={ref}
      rows={4}
      maxLength={maxLength}
      disabled={fieldControl.disabled}
      value={value}
      defaultValue={defaultValue}
      {...fieldControl.controlProps}
      onChange={(event) => {
        setText(event.target.value)
        onChange?.(event)
      }}
      {...props}
      className={cls(s.field, autoSize && s.fieldAutoSize, !showCount && className)}
    />
  )

  if (!showCount) return element

  return (
    <div className={cls(s.textareaWrap, className)} data-invalid={isInvalid || undefined}>
      {element}
      <span className={s.textareaCount} aria-live="polite">
        {maxLength !== undefined ? `${length} / ${maxLength}` : length}
      </span>
    </div>
  )
})
