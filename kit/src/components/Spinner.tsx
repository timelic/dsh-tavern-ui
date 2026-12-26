import { cls } from '../utils'
import s from './Spinner.module.css'

export type SpinnerProps = {
  size?: number | '100%' | 'sm' | 'md' | 'lg'
  label?: string
  className?: string
}

export function Spinner({ size = 'md', label, className }: SpinnerProps) {
  const pixels = typeof size === 'number' || size === '100%' ? size : { sm: 14, md: 16, lg: 22 }[size]
  return (
    <span
      className={cls(s.spinner, className)}
      style={{ width: pixels, height: pixels }}
      role={label ? 'status' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    />
  )
}
