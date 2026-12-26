import type { AnchorHTMLAttributes, ReactNode } from 'react'
import { cls } from '../utils'
import s from './Link.module.css'

export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: 'inline' | 'pill'
  external?: boolean
  children?: ReactNode
}

export function Link({ variant = 'inline', external = false, className, children, ...props }: LinkProps) {
  return (
    <a
      {...props}
      target={external ? '_blank' : props.target}
      rel={external ? 'noopener noreferrer' : props.rel}
      className={cls(s.link, variant === 'pill' && s.pill, className)}
    >
      {children}
    </a>
  )
}
