import { forwardRef, type ComponentProps, type ReactNode } from 'react'
import { cls } from '../utils'
import { Icon } from './Icon'
import s from './NavigationRow.module.css'

export type NavigationRowProps = Omit<ComponentProps<'button'>, 'children'> & {
  label: ReactNode
  description?: ReactNode
  descriptionExpanded?: boolean
  leading?: ReactNode
  actions?: ReactNode
  selectionControl?: ReactNode
  selected?: boolean
  activeGroup?: boolean
  rowClassName?: string
}

/** Keep menu triggers and checkboxes outside the navigation target. */
export const NavigationRow = forwardRef<HTMLButtonElement, NavigationRowProps>(function NavigationRow(
  {
    label,
    description,
    descriptionExpanded,
    leading,
    actions,
    selectionControl,
    selected,
    activeGroup,
    rowClassName,
    className,
    ...props
  },
  ref,
) {
  const expanded = props['aria-expanded']
  return (
    <div
      className={cls(
        s.row,
        Boolean(description && actions) && !selectionControl && s.withSummary,
        selected && s.selected,
        rowClassName,
      )}
    >
      {selectionControl}
      <button
        type="button"
        {...props}
        ref={ref}
        className={cls(s.target, className)}
        data-list-item=""
        data-selected={selected || undefined}
      >
        {!selectionControl && (
          <span className={cls(s.slot, activeGroup && s.active)}>
            {expanded == null ? (
              leading
            ) : (
              <>
                <span className={s.folder}>
                  {leading ?? <Icon name={expanded ? 'folderOpen' : 'folder'} strokeWidth={1.2} />}
                </span>
                <Icon className={s.arrow} name={expanded ? 'down' : 'right'} size={14} />
              </>
            )}
          </span>
        )}
        <span className={s.copy}>
          <span className={s.title}>{label}</span>
          {description && (
            <span className={s.description} data-expanded={descriptionExpanded || undefined}>
              {description}
            </span>
          )}
        </span>
      </button>
      {actions && <div className={s.actions}>{actions}</div>}
    </div>
  )
})
