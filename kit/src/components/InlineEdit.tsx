import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { isComposingEvent, cls } from '../utils'
import s from './InlineEdit.module.css'
export type InlineEditProps = {
  kind?: 'text' | 'number' | 'multiline'
  value: string | number
  onCommit: (next: string) => void | Promise<void>
  validate?: (next: string) => string | undefined
  error?: string
  placeholder?: string
  label?: string
  maxLength?: number
  unit?: string
  min?: number
  max?: number
  step?: number
  disabled?: boolean
  autoEdit?: boolean
  className?: string
}
export function InlineEdit({
  kind = 'text',
  value,
  onCommit,
  validate,
  error,
  placeholder,
  label,
  maxLength,
  unit,
  min,
  max,
  step,
  disabled,
  autoEdit,
  className,
}: InlineEditProps) {
  const [editing, setEditing] = useState(Boolean(autoEdit && !disabled))
  const [draft, setDraft] = useState(String(value))
  const [localError, setLocalError] = useState('')
  const [pending, setPending] = useState(false)
  const editor = useRef<HTMLInputElement | HTMLTextAreaElement>(null)
  const busy = useRef(false)
  const cancelled = useRef(false)
  const errorId = useId()
  useEffect(() => {
    if (editing) {
      editor.current?.focus()
      editor.current?.select()
    }
  }, [editing])
  useEffect(() => {
    if (!editing) setDraft(String(value))
  }, [value, editing])
  function start() {
    if (disabled) return
    cancelled.current = false
    setLocalError('')
    setDraft(String(value))
    setEditing(true)
  }
  function cancel() {
    cancelled.current = true
    setDraft(String(value))
    setLocalError('')
    setEditing(false)
  }
  async function commit() {
    if (cancelled.current || busy.current) return
    const problem = validate?.(draft)
    if (problem) {
      setLocalError(problem)
      return
    }
    if (draft === String(value)) {
      setEditing(false)
      return
    }
    busy.current = true
    setPending(true)
    try {
      await onCommit(draft)
      setEditing(false)
      setLocalError('')
    } catch (reason) {
      setLocalError(reason instanceof Error ? reason.message : String(reason))
    } finally {
      busy.current = false
      setPending(false)
    }
  }
  function keyDown(event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>) {
    if (isComposingEvent(event)) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      cancel()
    } else if (event.key === 'Enter' && (kind !== 'multiline' || event.ctrlKey || event.metaKey)) {
      event.preventDefault()
      void commit()
    }
  }
  const problem = localError || error
  const common = {
    value: draft,
    disabled: pending || disabled,
    placeholder,
    maxLength,
    'aria-label': label,
    'aria-invalid': problem ? true : undefined,
    'aria-describedby': problem ? errorId : undefined,
    'data-escape-owner': 'true',
    className: s.editor,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setDraft(event.target.value)
      setLocalError('')
    },
    onKeyDown: keyDown,
    onBlur: () => {
      void commit()
    },
  }
  return (
    <span className={cls(s.root, className)}>
      {editing ? (
        <>
          {kind === 'multiline' ? (
            <textarea {...common} ref={editor as React.RefObject<HTMLTextAreaElement>} />
          ) : (
            <input
              {...common}
              ref={editor as React.RefObject<HTMLInputElement>}
              type={kind}
              min={min}
              max={max}
              step={step}
            />
          )}
          {unit && <span className={s.unit}>{unit}</span>}
          {problem && (
            <span id={errorId} role="alert" className={s.error}>
              {problem}
            </span>
          )}
        </>
      ) : (
        <button type="button" className={s.display} disabled={disabled} aria-label={label} onClick={start}>
          {String(value) || placeholder || '\u00a0'}
          {unit && <span className={s.unit}>{unit}</span>}
        </button>
      )}
    </span>
  )
}
