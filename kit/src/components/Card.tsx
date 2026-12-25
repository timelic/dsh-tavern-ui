import { forwardRef, type HTMLAttributes } from 'react'
import { cls } from '../utils'
import s from './Card.module.css'

export type CardProps = HTMLAttributes<HTMLDivElement> & {
  padding?: 'none' | 'sm' | 'md' | 'lg'
  interactive?: boolean
}

export const Card = forwardRef<HTMLDivElement, CardProps>(function Card(
  { padding = 'md', interactive = false, className, ...props },
  ref,
) {
  return (
    <div ref={ref} {...props} className={cls(s.card, s[padding], interactive && s.interactive, className)} />
  )
})
