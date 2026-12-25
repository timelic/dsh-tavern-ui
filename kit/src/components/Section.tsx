import { useId, type ReactNode } from 'react'
import { Card } from '@seekbuddy/dsh-ui/seekbuddy/card'
import { cls } from '../utils'
import s from '../Tavern.module.css'

export type SectionProps = {
  title: string
  description?: ReactNode
  action?: ReactNode
  variant?: 'card' | 'settings' | 'plain'
  children?: ReactNode
  className?: string
}

export function Section({ title, description, action, variant = 'card', children, className }: SectionProps) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={cls(s.section, className)}>
      <div className={s.sectionHead}>
        <div className={s.sectionHeadCopy}>
          <h3 id={id} className={s.sectionTitle}>
            {title}
          </h3>
          {description && <div className={s.sectionNote}>{description}</div>}
        </div>
        {action != null && <div className={s.sectionAction}>{action}</div>}
      </div>
      {variant === 'plain' ? (
        <div className={cls(s.group, s.groupPlain)}>{children}</div>
      ) : variant === 'settings' ? (
        <div className={cls(s.group, s.groupSettings)}>{children}</div>
      ) : (
        <Card padding="none" className={s.group}>
          {children}
        </Card>
      )}
    </section>
  )
}

export type SettingRowProps = {
  title: string
  description?: ReactNode
  leading?: ReactNode
  layout?: 'horizontal' | 'vertical'
  disabled?: boolean
  children?: ReactNode
  className?: string
}

export function SettingRow({
  title,
  description,
  leading,
  layout = 'horizontal',
  disabled = false,
  children,
  className,
}: SettingRowProps) {
  return (
    <div
      className={cls(s.settingRow, layout === 'vertical' && s.settingRowVertical, className)}
      data-disabled={disabled || undefined}
    >
      <div className={s.settingLead}>
        {leading != null && (
          <span className={s.settingIcon} aria-hidden>
            {leading}
          </span>
        )}
        <div className={s.settingCopy}>
          <div className={s.settingTitle}>{title}</div>
          {description && <div className={s.note}>{description}</div>}
        </div>
      </div>
      {children != null && children !== false && <div className={s.settingControl}>{children}</div>}
    </div>
  )
}

export type PanelHeaderProps = {
  title: string
  description?: ReactNode
  leading?: ReactNode
  badge?: ReactNode
  divider?: boolean
  children?: ReactNode
  className?: string
}

export function PanelHeader({
  title,
  description,
  leading,
  badge,
  divider = false,
  children,
  className,
}: PanelHeaderProps) {
  return (
    <header className={cls(s.panelHeader, divider && s.panelHeaderDivider, className)}>
      <div className={s.panelMain}>
        {leading != null && <div className={s.panelLeading}>{leading}</div>}
        <div className={s.panelCopy}>
          <div className={s.panelTitleRow}>
            <h2 className={s.panelTitle}>{title}</h2>
            {badge}
          </div>
          {description && <div className={s.panelNote}>{description}</div>}
        </div>
      </div>
      {children != null && children !== false && <div className={s.panelActions}>{children}</div>}
    </header>
  )
}
