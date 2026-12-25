import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { Button, StateDot, Toast } from '@seekbuddy/dsh-ui'
import { IconChevronDownOutlineRegular, IconWarningOutlineRegular } from '@seekbuddy/dsh-ui/icons'
import { useTavernLocale } from '../locale'
import { cls } from '../utils'
import s from './FailureNotice.module.css'

/**
 * Retain a failed read notice during a manual retry while keeping the retry button
 * in-place with a spinner, and emitting one transient Toast if the retry fails again.
 * Faithful to upstream DSH `ui-primitives/FailureNotice`.
 */
export function useRetryNotice(message: string | undefined, loading: boolean, retry: () => void) {
  const [held, setHeld] = useState<string>()
  const [elapsed, setElapsed] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (held === undefined) return
    const timer = window.setTimeout(() => setElapsed(true), 400)
    return () => window.clearTimeout(timer)
  }, [held])

  if (held !== undefined && !loading && (elapsed || message === undefined)) {
    setHeld(undefined)
    setElapsed(false)
    setFailed(message !== undefined)
  }
  if (failed && (loading || message === undefined)) setFailed(false)

  return {
    message: message ?? held,
    retryBusy: held !== undefined || loading,
    retryFailed: failed,
    onRetry: () => {
      setFailed(false)
      setHeld(message)
      retry()
    },
  }
}

export type FailureNoticeProps = {
  message: string
  retryLabel?: string
  retryAriaLabel?: string
  retryDisabled?: boolean
  retryBusy?: boolean
  retryFailed?: boolean
  onRetry?: () => void
  children?: ReactNode
  role?: 'alert' | 'status'
  className?: string
}

export function FailureNotice({
  message,
  retryLabel,
  retryAriaLabel,
  retryDisabled,
  retryBusy,
  retryFailed,
  onRetry,
  children,
  role = 'alert',
  className,
}: FailureNoticeProps) {
  const locale = useTavernLocale()
  const resolvedRetryLabel = retryLabel ?? locale.retry
  const [dismissed, setDismissed] = useState(false)
  const dismiss = useCallback(() => setDismissed(true), [])
  if (dismissed && !retryFailed) setDismissed(false)
  const [expanded, setExpanded] = useState(false)

  return (
    <div className={cls(s.failureNotice, className)}>
      {retryFailed && !dismissed && <Toast text={message} icon={<IconWarningOutlineRegular />} onDone={dismiss} />}
      <span className={s.failureMessage} role={role}>
        {children === undefined ? (
          message
        ) : (
          <button
            type="button"
            className={s.failureToggle}
            aria-expanded={expanded}
            onClick={() => setExpanded((value) => !value)}
          >
            <span>{message}</span>
            <IconChevronDownOutlineRegular size={12} aria-hidden="true" />
          </button>
        )}
      </span>
      {children !== undefined && (
        <div className={s.failureDetails} hidden={!expanded}>
          {children}
        </div>
      )}
      {resolvedRetryLabel !== '' && onRetry !== undefined && (
        <Button
          variant="outline"
          size="sm"
          aria-label={retryAriaLabel ?? resolvedRetryLabel}
          aria-busy={retryBusy}
          disabled={retryDisabled || retryBusy}
          onClick={onRetry}
        >
          <span className={s.retryLabel}>
            <span className={retryBusy ? s.retryTextHidden : undefined}>{resolvedRetryLabel}</span>
            {retryBusy && (
              <span className={s.retrySpinner} aria-hidden="true">
                <StateDot state="ongoing" />
              </span>
            )}
          </span>
        </Button>
      )}
    </div>
  )
}
