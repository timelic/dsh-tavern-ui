import {
  forwardRef,
  useEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent,
  type Ref,
} from 'react'
import { Icon } from './Icon'
import { useTavernLocale } from '../locale'
import { cls, isComposingEvent } from '../utils'
import s from './InlineAdd.module.css'

export type InlineAddProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  /** Label shown on the dashed `+` button and as the input's accessible name. */
  label: string
  placeholder?: string
  confirmLabel?: string
  cancelLabel?: string
  /** Called with the trimmed non-empty text on Enter or confirm. Return `false` to stay open. */
  onConfirm: (value: string) => void | boolean | Promise<void | boolean>
  onCancel?: () => void
  maxLength?: number
  disabled?: boolean
  busy?: boolean
  className?: string
}

export const InlineAdd = forwardRef<HTMLElement, InlineAddProps>(function InlineAdd(
  {
    label,
    placeholder,
    confirmLabel,
    cancelLabel,
    onConfirm,
    onCancel,
    maxLength,
    disabled = false,
    busy = false,
    className,
    onClick,
    ...rest
  },
  ref,
) {
  const locale = useTavernLocale()
  const resolvedConfirmLabel = confirmLabel ?? locale.confirmAction(label)
  const resolvedCancelLabel = cancelLabel ?? locale.cancel
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const isBusy = busy || submitting

  useEffect(() => {
    if (editing) inputRef.current?.focus({ preventScroll: true })
  }, [editing])

  function close() {
    setEditing(false)
    setDraft('')
  }

  function cancel() {
    close()
    onCancel?.()
  }

  async function accept() {
    const trimmed = draft.trim()
    if (!trimmed || isBusy || disabled) return
    setSubmitting(true)
    try {
      const result = await onConfirm(trimmed)
      if (result !== false) close()
    } finally {
      setSubmitting(false)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (isComposingEvent(event)) return
    if (event.key === 'Enter') {
      event.preventDefault()
      void accept()
    } else if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      cancel()
    }
  }

  if (!editing) {
    return (
      <button
        ref={ref as Ref<HTMLButtonElement>}
        type="button"
        {...rest}
        className={cls(s.inlineAddBtn, className)}
        disabled={disabled}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) setEditing(true)
        }}
      >
        <Icon name="plus" size={14} />
        <span>{label}</span>
      </button>
    )
  }

  return (
    <div
      ref={ref as Ref<HTMLDivElement>}
      {...rest}
      className={cls(s.inlineAddRow, className)}
      data-busy={isBusy || undefined}
      onClick={onClick}
    >
      <input
        ref={inputRef}
        type="text"
        className={s.inlineAddInput}
        value={draft}
        maxLength={maxLength}
        disabled={isBusy}
        placeholder={placeholder ?? label}
        aria-label={label}
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => setDraft(event.target.value)}
        onKeyDown={handleKeyDown}
        onBlur={() => {
          if (!draft.trim() && !isBusy) cancel()
        }}
      />
      <button
        type="button"
        className={s.inlineAddConfirm}
        disabled={isBusy || !draft.trim()}
        aria-label={resolvedConfirmLabel}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => void accept()}
      >
        <Icon name="check" size={14} />
      </button>
      <button
        type="button"
        className={s.inlineAddCancel}
        disabled={isBusy}
        aria-label={resolvedCancelLabel}
        onMouseDown={(event) => event.preventDefault()}
        onClick={cancel}
      >
        <Icon name="close" size={14} />
      </button>
    </div>
  )
})
