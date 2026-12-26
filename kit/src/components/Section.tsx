import { useId, type ReactNode } from 'react'
import { Card } from './Card'
import { HelpTip } from './HelpTip'
import { Icon } from './Icon'
import { useControllableState } from '../hooks/useControllableState'
import { useTavernLocale } from '../locale'
import { cls } from '../utils'
import s from './Section.module.css'

export type SectionProps = {
  title: string
  description?: ReactNode
  help?: ReactNode
  helpLabel?: string
  badge?: ReactNode
  action?: ReactNode
  variant?: 'card' | 'settings' | 'plain'
  collapsible?: boolean
  /** Preserve child state and focus targets while collapsed. */
  keepMounted?: boolean
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  children?: ReactNode
  className?: string
}

export function Section({
  title,
  description,
  help,
  helpLabel,
  badge,
  action,
  variant = 'card',
  collapsible = false,
  keepMounted = false,
  defaultOpen = true,
  open,
  onOpenChange,
  children,
  className,
}: SectionProps) {
  const locale = useTavernLocale()
  const resolvedHelpLabel = helpLabel ?? locale.helpLabel(title)
  const id = useId()
  const [controlledOpen, setControlledOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const isOpen = collapsible ? controlledOpen : true

  function toggle() {
    setControlledOpen(!isOpen)
  }

  return (
    <section aria-labelledby={id} className={cls(s.section, className)}>
      <div className={s.sectionHead}>
        <div className={s.sectionHeadCopy}>
          {collapsible ? (
            <div className={s.sectionTitleRow}>
              <button
                type="button"
                id={id}
                className={s.sectionToggle}
                aria-expanded={isOpen}
                aria-controls={keepMounted || isOpen ? id + '-body' : undefined}
                onClick={toggle}
              >
                <Icon
                  name="right"
                  size={13}
                  className={cls(s.sectionChevron, isOpen && s.sectionChevronOpen)}
                />
                <span className={s.sectionTitle}>{title}</span>
                {badge != null && <span className={s.sectionBadge}>{badge}</span>}
              </button>
              {help != null && <HelpTip label={resolvedHelpLabel}>{help}</HelpTip>}
            </div>
          ) : (
            <div className={s.sectionTitleRow}>
              <h3 id={id} className={s.sectionTitle}>
                {title}
              </h3>
              {help != null && <HelpTip label={resolvedHelpLabel}>{help}</HelpTip>}
              {badge != null && <span className={s.sectionBadge}>{badge}</span>}
            </div>
          )}
          {description && <div className={s.sectionNote}>{description}</div>}
        </div>
        {action != null && <div className={s.sectionAction}>{action}</div>}
      </div>
      {(isOpen || keepMounted) &&
        (variant === 'plain' ? (
          <div id={id + '-body'} hidden={!isOpen} className={cls(s.group, s.groupPlain)}>{children}</div>
        ) : variant === 'settings' ? (
          <div id={id + '-body'} hidden={!isOpen} className={cls(s.group, s.groupSettings)}>{children}</div>
        ) : (
          <Card id={id + '-body'} hidden={!isOpen} padding="none" className={s.group}>
            {children}
          </Card>
        ))}
    </section>
  )
}

export type SettingRowProps = {
  title: string
  description?: ReactNode
  help?: ReactNode
  helpLabel?: string
  leading?: ReactNode
  layout?: 'horizontal' | 'vertical'
  disabled?: boolean
  onClick?: () => void
  chevron?: boolean
  children?: ReactNode
  className?: string
}

/**
 * 设置分组行（用于 `Section variant="settings"`）。
 * - `layout="horizontal"`（默认）：严格单行不折行，适用于 `Switch`、`Select`、跳转行（`chevron`）、短 `NumberInput` 与极短单行文本 `Input`（自动紧凑右对齐）。
 * - `layout="vertical"`：标签在上、控件 100% 满宽，适用于长文本 `Input`、`Textarea` 或多控件组合。
 */
export function SettingRow({
  title,
  description,
  help,
  helpLabel,
  leading,
  layout = 'horizontal',
  disabled = false,
  onClick,
  chevron = false,
  children,
  className,
}: SettingRowProps) {
  const locale = useTavernLocale()
  const resolvedHelpLabel = helpLabel ?? locale.helpLabel(title)
  const content = (
    <>
      <div className={s.settingLead}>
        {leading != null && (
          <span className={s.settingIcon} aria-hidden>
            {leading}
          </span>
        )}
        <div className={s.settingCopy}>
          <div className={s.settingTitleRow}>
            <div className={s.settingTitle}>{title}</div>
            {help != null && <HelpTip label={resolvedHelpLabel}>{help}</HelpTip>}
          </div>
          {description && <div className={s.note}>{description}</div>}
        </div>
      </div>
      {(children != null && children !== false) || chevron ? (
        <div className={s.settingControl}>
          {children}
          {chevron && <Icon name="right" size={14} className={s.settingChevron} />}
        </div>
      ) : null}
    </>
  )

  if (onClick) {
    return (
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        className={cls(
          s.settingRow,
          s.settingRowInteractive,
          layout === 'vertical' && s.settingRowVertical,
          className,
        )}
        data-disabled={disabled || undefined}
      >
        {content}
      </button>
    )
  }

  return (
    <div
      className={cls(s.settingRow, layout === 'vertical' && s.settingRowVertical, className)}
      data-disabled={disabled || undefined}
    >
      {content}
    </div>
  )
}

export type PanelHeaderProps = {
  title: string
  description?: ReactNode
  help?: ReactNode
  helpLabel?: string
  leading?: ReactNode
  badge?: ReactNode
  divider?: boolean
  children?: ReactNode
  className?: string
}

export function PanelHeader({
  title,
  description,
  help,
  helpLabel,
  leading,
  badge,
  divider = false,
  children,
  className,
}: PanelHeaderProps) {
  const locale = useTavernLocale()
  const resolvedHelpLabel = helpLabel ?? locale.helpLabel(title)
  return (
    <header className={cls(s.panelHeader, divider && s.panelHeaderDivider, className)}>
      <div className={s.panelMain}>
        {leading != null && <div className={s.panelLeading}>{leading}</div>}
        <div className={s.panelCopy}>
          <div className={s.panelTitleRow}>
            <h2 className={s.panelTitle}>{title}</h2>
            {help != null && <HelpTip label={resolvedHelpLabel}>{help}</HelpTip>}
            {badge}
          </div>
          {description && <div className={s.panelNote}>{description}</div>}
        </div>
      </div>
      {children != null && children !== false && <div className={s.panelActions}>{children}</div>}
    </header>
  )
}
