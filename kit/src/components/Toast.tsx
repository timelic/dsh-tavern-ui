import type { ReactNode } from 'react'
import { Portal } from '../overlay/Portal'
import { cls } from '../utils'
import s from './Toast.module.css'
export type ToastProps = {
  tone?: 'info' | 'success' | 'warning' | 'error'
  title?: ReactNode
  description?: ReactNode
  action?: ReactNode
  onClose?: () => void
  children?: ReactNode
}
export type ToastEntry = ToastProps & { id: string }
export function Toast({ tone = 'info', title, description, action, onClose, children }: ToastProps) {
  return (
    <div className={cls(s.toast, s[tone])} role={tone === 'error' ? 'alert' : 'status'}>
      <div className={s.content}>
        {title && <div className={s.title}>{title}</div>}
        {description && <div>{description}</div>}
        {children}
      </div>
      {action}
      {onClose && (
        <button type="button" aria-label="Close" className={s.close} onClick={onClose}>
          ×
        </button>
      )}
    </div>
  )
}
export type ToastViewportProps = { items: ToastEntry[]; onDismiss: (id: string) => void }
export function ToastViewport({ items, onDismiss }: ToastViewportProps) {
  return (
    <Portal>
      <div className={s.viewport}>
        {items.map(({ id, onClose, ...item }) => (
          <Toast
            key={id}
            {...item}
            onClose={() => {
              onClose?.()
              onDismiss(id)
            }}
          />
        ))}
      </div>
    </Portal>
  )
}
