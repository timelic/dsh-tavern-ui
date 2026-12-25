import { Component, type ErrorInfo, type ReactNode } from 'react'
import { FailureNotice } from './FailureNotice'
import { useTavernLocale } from '../locale'

export type ErrorBoundaryProps = {
  children: ReactNode
  /** Fallback summary shown in FailureNotice when a child throws during render. */
  message?: string
  retryLabel?: string
  /** Optional key(s); changing any value automatically resets the error state. */
  resetKeys?: readonly unknown[]
  /** Optional custom fallback renderer instead of the default FailureNotice. */
  fallback?: (info: { error: Error; reset: () => void }) => ReactNode
  onError?: (error: Error, info: ErrorInfo) => void
  onReset?: () => void
  className?: string
}

type ErrorBoundaryState = {
  error: Error | null
}

type ErrorBoundaryFallbackProps = {
  message?: string
  retryLabel?: string
  onRetry: () => void
  className?: string
  errorMessage?: string
}

function ErrorBoundaryFallback({
  message,
  retryLabel,
  onRetry,
  className,
  errorMessage,
}: ErrorBoundaryFallbackProps) {
  const locale = useTavernLocale()
  return (
    <FailureNotice
      message={message ?? locale.errorBoundaryMessage}
      retryLabel={retryLabel ?? locale.retry}
      onRetry={onRetry}
      className={className}
    >
      {errorMessage || undefined}
    </FailureNotice>
  )
}

function keysChanged(prev?: readonly unknown[], next?: readonly unknown[]): boolean {
  if (prev === next) return false
  if (!prev || !next || prev.length !== next.length) return true
  for (let i = 0; i < prev.length; i++) {
    if (!Object.is(prev[i], next[i])) return true
  }
  return false
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error, info)
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (this.state.error && keysChanged(prevProps.resetKeys, this.props.resetKeys)) {
      this.setState({ error: null })
    }
  }

  reset = () => {
    this.setState({ error: null })
    this.props.onReset?.()
  }

  render(): ReactNode {
    const { error } = this.state
    if (!error) return this.props.children

    if (this.props.fallback) {
      return this.props.fallback({ error, reset: this.reset })
    }

    return (
      <ErrorBoundaryFallback
        message={this.props.message}
        retryLabel={this.props.retryLabel}
        onRetry={this.reset}
        className={this.props.className}
        errorMessage={error.message}
      />
    )
  }
}
