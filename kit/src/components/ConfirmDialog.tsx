import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Checkbox, Input, Modal as Dialog } from '@seekbuddy/dsh-ui'
import { Alert } from './Alert'
import { Button } from './Button'
import { Inline, Stack } from './Layout'
import { isComposingEvent } from '../utils'
import s from './ConfirmDialog.module.css'

export type ConfirmDialogProps = {
  open: boolean
  title: string
  description?: ReactNode
  children?: ReactNode
  tone?: 'default' | 'danger'
  confirmLabel?: string
  cancelLabel?: string
  /** Optional "don't show again" checkbox label; state is passed to `onConfirm`. */
  dontAskAgainLabel?: string
  onConfirm: (options: { dontAskAgain: boolean }) => void | Promise<void>
  onClose: () => void
  className?: string
}

export function ConfirmDialog({
  open,
  title,
  description,
  children,
  tone = 'default',
  confirmLabel = '确认',
  cancelLabel = '取消',
  dontAskAgainLabel,
  onConfirm,
  onClose,
  className,
}: ConfirmDialogProps) {
  const [busy, setBusy] = useState(false)
  const [dontAskAgain, setDontAskAgain] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (open) {
      setBusy(false)
      setDontAskAgain(false)
      setError('')
    }
  }, [open])

  async function handleConfirm() {
    if (busy) return
    setBusy(true)
    setError('')
    try {
      await onConfirm({ dontAskAgain })
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err || '操作失败，请稍后重试'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      open={open}
      title={title}
      closeLabel="关闭"
      tone={tone === 'danger' ? 'warning' : undefined}
      onClose={() => {
        if (!busy) onClose()
      }}
      className={className}
      footer={
        <div className={s.confirmFooter}>
          {dontAskAgainLabel ? (
            <Checkbox
              label={dontAskAgainLabel}
              checked={dontAskAgain}
              disabled={busy}
              onChange={(checked) => setDontAskAgain(checked)}
            />
          ) : (
            <span />
          )}
          <Inline gap={8}>
            <Button disabled={busy} onClick={onClose}>
              {cancelLabel}
            </Button>
            <Button
              variant={tone === 'danger' ? 'outline' : 'primary'}
              danger={tone === 'danger'}
              loading={busy}
              onClick={() => void handleConfirm()}
            >
              {confirmLabel}
            </Button>
          </Inline>
        </div>
      }
    >
      <Stack gap={12}>
        {description && <div className={s.confirmDesc}>{description}</div>}
        {children}
        {error && <Alert tone="error">{error}</Alert>}
      </Stack>
    </Dialog>
  )
}

export type PromptDialogProps = {
  open: boolean
  title: string
  description?: ReactNode
  label?: string
  initialValue?: string
  placeholder?: string
  maxLength?: number
  allowEmpty?: boolean
  confirmLabel?: string
  cancelLabel?: string
  validate?: (value: string) => string | undefined
  onSubmit: (value: string) => void | Promise<void>
  onClose: () => void
  className?: string
}

export function PromptDialog({
  open,
  title,
  description,
  label,
  initialValue = '',
  placeholder,
  maxLength,
  allowEmpty = false,
  confirmLabel = '确认',
  cancelLabel = '取消',
  validate,
  onSubmit,
  onClose,
  className,
}: PromptDialogProps) {
  const [draft, setDraft] = useState(initialValue)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) {
      setDraft(initialValue)
      setBusy(false)
      setError('')
      requestAnimationFrame(() => {
        inputRef.current?.focus({ preventScroll: true })
        inputRef.current?.select()
      })
    }
  }, [open, initialValue])

  const trimmed = draft.trim()
  const canSubmit = !busy && (allowEmpty || trimmed.length > 0)

  async function submit() {
    if (!canSubmit) return
    const problem = validate?.(trimmed) ?? ''
    if (problem) {
      setError(problem)
      inputRef.current?.focus()
      return
    }
    setBusy(true)
    setError('')
    try {
      await onSubmit(trimmed)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err || '保存失败，请稍后重试'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Dialog
      open={open}
      title={title}
      closeLabel="关闭"
      onClose={() => {
        if (!busy) onClose()
      }}
      className={className}
      footer={
        <Inline gap={8} justify="end">
          <Button disabled={busy} onClick={onClose}>
            {cancelLabel}
          </Button>
          <Button variant="primary" loading={busy} disabled={!canSubmit} onClick={() => void submit()}>
            {confirmLabel}
          </Button>
        </Inline>
      }
    >
      <Stack gap={12}>
        {description && <div className={s.confirmDesc}>{description}</div>}
        <Input
          ref={inputRef}
          value={draft}
          maxLength={maxLength}
          placeholder={placeholder}
          aria-label={label ?? title}
          aria-invalid={error ? true : undefined}
          disabled={busy}
          onChange={(event) => {
            setDraft(event.target.value)
            setError('')
          }}
          onKeyDown={(event) => {
            if (isComposingEvent(event)) return
            if (event.key === 'Enter') {
              event.preventDefault()
              void submit()
            }
          }}
        />
        {error && <Alert tone="error">{error}</Alert>}
      </Stack>
    </Dialog>
  )
}
