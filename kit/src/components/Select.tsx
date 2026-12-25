import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Menu } from '@seekbuddy/dsh-ui'
import { Icon } from './Icon'
import { cls, openWithArrow } from '../utils'
import s from '../Tavern.module.css'

export type SelectOption =
  | string
  | {
      id: string
      label: string
      description?: string
      icon?: ReactNode
      disabled?: boolean
      group?: string
    }

export type SelectProps = {
  'aria-label': string
  options: readonly SelectOption[]
  value?: string
  defaultValue?: string
  placeholder?: string
  onChange?: (value: string) => void
  disabled?: boolean
  name?: string
  variant?: 'ghost' | 'outline'
  size?: 'sm' | 'md'
  align?: 'start' | 'end'
  dense?: boolean
  maxVisibleRows?: number
  searchable?: boolean
  searchPlaceholder?: string
  emptyMessage?: string
  fullWidth?: boolean
  className?: string
}

export function Select({
  'aria-label': label,
  options,
  value,
  defaultValue,
  placeholder = '请选择',
  onChange,
  disabled,
  name,
  variant = 'ghost',
  size = 'md',
  align = 'end',
  dense,
  maxVisibleRows,
  searchable = false,
  searchPlaceholder = '搜索选项…',
  emptyMessage = '没有匹配项',
  fullWidth = false,
  className,
}: SelectProps) {
  const normalized = useMemo(
    () =>
      options.map((option) =>
        typeof option === 'string' ? { id: option, label: option } : option,
      ),
    [options],
  )
  const [selected, setSelected] = useState(defaultValue)
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const current =
    normalized.find((item) => item.id === (value ?? selected)) ??
    (value === undefined ? normalized.find((item) => !item.disabled) : undefined)
  const inactive = disabled || !normalized.some((item) => !item.disabled)
  const trigger = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const form = trigger.current?.form
    if (!form || value !== undefined) return
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented) return
        setSelected(defaultValue)
        setOpen(false)
        setQuery('')
      })
    }
    form.addEventListener('reset', reset)
    return () => form.removeEventListener('reset', reset)
  }, [defaultValue, value])

  useEffect(() => {
    if (inactive) setOpen(false)
  }, [inactive])

  const menuItems = useMemo(() => {
    const q = searchable ? query.trim().toLowerCase() : ''
    const filtered = q
      ? normalized.filter(
          (item) =>
            item.label.toLowerCase().includes(q) ||
            (item.description && item.description.toLowerCase().includes(q)) ||
            (item.group && item.group.toLowerCase().includes(q)),
        )
      : normalized

    const entries: NonNullable<React.ComponentProps<typeof Menu>['items']>[number][] = []
    let lastGroup: string | undefined
    for (const item of filtered) {
      if (item.group && item.group !== lastGroup) {
        if (entries.length > 0) entries.push({ type: 'separator', id: `__sep_${item.group}` })
        entries.push({ type: 'label', id: `__grp_${item.group}`, text: item.group })
        lastGroup = item.group
      }
      entries.push({
        id: item.id,
        icon: item.icon,
        disabled: item.disabled,
        label: item.description ? (
          <span className={s.selectOptionRich}>
            <span className={s.selectOptionTitle}>{item.label}</span>
            <span className={s.selectOptionDesc}>{item.description}</span>
          </span>
        ) : (
          item.label
        ),
      })
    }
    return entries
  }, [normalized, query, searchable])

  const expanded = open && !inactive
  const close = () => {
    setOpen(false)
    setQuery('')
  }

  return (
    <>
      {name && current && (
        <input type="hidden" name={name} disabled={inactive || current.disabled} value={current.id} />
      )}
      <Menu
        className={cls(s.select, fullWidth && s.selectFull, className)}
        open={expanded}
        onClose={close}
        items={menuItems}
        selectedId={current?.id}
        align={align}
        dense={dense}
        maxVisibleRows={maxVisibleRows}
        portal
        autoFocus={!searchable}
        minWidthFromAnchor
        search={
          searchable
            ? {
                label: searchPlaceholder,
                clearLabel: '清除',
                value: query,
                onChange: setQuery,
                emptyMessage,
              }
            : undefined
        }
        onSelect={(id) => {
          close()
          if (id === current?.id) return
          if (value === undefined) setSelected(id)
          onChange?.(id)
        }}
        anchor={
          <button
            type="button"
            ref={trigger}
            className={cls(
              s.trigger,
              variant === 'outline' && s.triggerOutline,
              size === 'sm' && s.triggerSm,
              fullWidth && s.triggerFull,
            )}
            data-placeholder={!current || undefined}
            title={current?.label}
            disabled={inactive}
            aria-label={label + ' · ' + (current?.label ?? placeholder)}
            aria-haspopup="menu"
            aria-expanded={expanded}
            onKeyDown={(event) => openWithArrow(event, open, setOpen)}
            onClick={() => (open ? close() : setOpen(true))}
          >
            {current?.icon && <span className={s.triggerIcon}>{current.icon}</span>}
            <span className={s.triggerValue}>{current?.label ?? placeholder}</span>
            <Icon name="down" size={14} className={s.chevron} />
          </button>
        }
      />
    </>
  )
}
