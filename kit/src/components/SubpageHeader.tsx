import type { ReactNode } from 'react'
import { cls } from '../utils'
import { Icon } from './Icon'
import s from './SubpageHeader.module.css'

export type SubpageHeaderProps = {
  parent?: ReactNode
  onBack?: () => void
  backLabel?: string
  title: ReactNode
  badge?: ReactNode
  description?: ReactNode
  actions?: ReactNode
  sticky?: boolean
  divider?: boolean
  className?: string
}

export function SubpageHeader({
  parent,
  onBack,
  backLabel = 'Back',
  title,
  badge,
  description,
  actions,
  sticky,
  divider,
  className,
}: SubpageHeaderProps) {
  return (
    <header className={cls(s.header, sticky && s.sticky, divider && s.divider, className)}>
      <div className={cls(s.content, parent == null && s.compact)}>
        {onBack && parent == null && (
          <button type="button" onClick={onBack} aria-label={backLabel} className={s.back}>
            <Icon name="arrowLeft" />
          </button>
        )}
        <div className={s.copy}>
          {parent != null && (
            <div className={s.parent}>
              {onBack && (
                <button type="button" onClick={onBack} aria-label={backLabel} className={s.back}>
                  <Icon name="arrowLeft" />
                </button>
              )}
              {parent}
            </div>
          )}
          <div className={s.titleRow}>
            <h2 className={s.title}>{title}</h2>
            {badge}
          </div>
          {description != null && <div className={s.description}>{description}</div>}
        </div>
        {actions != null && <div className={s.actions}>{actions}</div>}
      </div>
    </header>
  )
}
