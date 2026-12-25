import { Component, type ErrorInfo, type ReactNode } from 'react'
import { FailureNotice } from './FailureNotice'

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

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    if (this.props.fallback) {
      return this.props.fallback({ error, reset: this.reset })
    }

    return (
      <FailureNotice
        message={this.props.message ?? '这一项暂时无法显示'}
        retryLabel={this.props.retryLabel ?? '重试'}
        onRetry={this.reset}
        className={this.props.className}
      >
        {error.message || undefined}
      </FailureNotice>
    )
  }
}
