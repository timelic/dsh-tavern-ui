import { forwardRef, useRef, type ComponentProps } from 'react'
import { Input } from '@seekbuddy/dsh-ui'
import { IconCloseFillRegular } from '@seekbuddy/dsh-ui/icons'
import { useField } from './Field'
import { Icon } from './Icon'
import { useControllableState } from '../hooks/useControllableState'
import { cls, mergeIds, mergeRefs } from '../utils'
import s from './Input.module.css'

export type SearchInputProps = Omit<ComponentProps<typeof Input>, 'type' | 'icon' | 'size'> & {
  label?: string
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
  const field = useField()
  const innerRef = useRef<HTMLInputElement | null>(null)
  const [text, setText] = useControllableState<string>({
    value: value !== undefined ? String(value) : undefined,
    defaultValue: () => String(defaultValue ?? ''),
  })

  const isDisabled = disabledProp ?? field?.disabled ?? false
  const resolvedId = idProp ?? field?.id
  const mergedDescribedBy = mergeIds(ariaDescribedByProp, field?.describedBy)
  const resolvedInvalid = ariaInvalidProp ?? (field?.invalid ? true : undefined)
  const isInvalid = resolvedInvalid === true || resolvedInvalid === 'true'
  const resolvedRequired = ariaRequiredProp ?? (field?.required || undefined)
  const resolvedLabelledBy =
    ariaLabelledByProp ?? (!label && !ariaLabelProp ? field?.labelId : undefined)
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
      <Input
        ref={mergeRefs(innerRef, ref)}
        id={resolvedId}
        type="search"
        aria-label={ariaLabelProp ?? label}
        aria-labelledby={resolvedLabelledBy}
        aria-describedby={mergedDescribedBy}
        aria-invalid={resolvedInvalid}
        aria-required={resolvedRequired}
        data-invalid={isInvalid || undefined}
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
  const field = useField()
  const [text, setText] = useControllableState<string>({
    value: value !== undefined ? String(value) : undefined,
    defaultValue: () => String(defaultValue ?? ''),
  })

  const length = text.length
  const isDisabled = disabledProp ?? field?.disabled
  const resolvedId = idProp ?? field?.id
  const mergedDescribedBy = mergeIds(ariaDescribedByProp, field?.describedBy)
  const resolvedInvalid = ariaInvalidProp ?? (error || field?.invalid ? true : undefined)
  const isInvalid = resolvedInvalid === true || resolvedInvalid === 'true'
  const resolvedRequired = ariaRequiredProp ?? (field?.required || undefined)
  const resolvedLabelledBy =
    ariaLabelledByProp ?? (!ariaLabelProp && field?.labelId ? field.labelId : undefined)

  const element = (
    <textarea
      ref={ref}
      id={resolvedId}
      rows={4}
      maxLength={maxLength}
      disabled={isDisabled}
      value={value}
      defaultValue={defaultValue}
      aria-label={ariaLabelProp}
      aria-labelledby={resolvedLabelledBy}
      aria-describedby={mergedDescribedBy}
      aria-invalid={resolvedInvalid}
      aria-required={resolvedRequired}
      data-invalid={isInvalid || undefined}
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
