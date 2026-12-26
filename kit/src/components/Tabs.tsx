import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react'
import { useControllableState } from '../hooks/useControllableState'
import { cls } from '../utils'
import s from './Tabs.module.css'

export type TabItem = {
  id: string
  label: ReactNode
  icon?: ReactNode
  badge?: ReactNode
  disabled?: boolean
  /** ID of an existing panel managed by the caller, e.g. a persistent iframe. */
  panelId?: string
  content?: ReactNode
}
export type TabsProps = {
  items: readonly TabItem[]
  value?: string
  defaultValue?: string
  onChange?: (id: string) => void
  onValueChange?: (id: string) => void
  variant?: 'underline' | 'pill'
  size?: 'sm' | 'md'
  label?: string
  className?: string
  children?: ReactNode
}
export function Tabs({
  items,
  value,
  defaultValue,
  onChange,
  onValueChange,
  variant = 'underline',
  size = 'md',
  label,
  className,
  children,
}: TabsProps) {
  const [current, setCurrent] = useControllableState({
    value,
    defaultValue: defaultValue ?? items.find((item) => !item.disabled)?.id ?? '',
    onChange: (id) => {
      onChange?.(id)
      onValueChange?.(id)
    },
  })
  const base = useId()
  const refs = useRef<Array<HTMLButtonElement | null>>([])
  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const enabled = items.map((item, i) => (!item.disabled ? i : -1)).filter((i) => i >= 0)
    if (!enabled.length) return
    const pos = enabled.indexOf(index)
    let next: number
    if (event.key === 'Home') next = enabled[0]
    else if (event.key === 'End') next = enabled[enabled.length - 1]
    else if (event.key === 'ArrowRight') next = enabled[(pos + 1) % enabled.length]
    else if (event.key === 'ArrowLeft') next = enabled[(pos - 1 + enabled.length) % enabled.length]
    else return
    event.preventDefault()
    setCurrent(items[next].id)
    refs.current[next]?.focus()
  }
  return (
    <div className={cls(s.root, className)}>
      <div role="tablist" aria-label={label} className={s.list} data-variant={variant} data-size={size}>
        {items.map((item, i) => (
          <button
            key={item.id}
            ref={(node) => {
              refs.current[i] = node
            }}
            id={`${base}-tab-${i}`}
            type="button"
            role="tab"
            aria-selected={current === item.id}
            aria-controls={item.panelId || `${base}-panel-${i}`}
            tabIndex={current === item.id ? 0 : -1}
            disabled={item.disabled}
            onClick={() => setCurrent(item.id)}
            onKeyDown={(event) => navigate(event, i)}
            className={s.tab}
          >
            {item.icon}
            {item.label}
            {item.badge}
          </button>
        ))}
      </div>
      {items.map((item, i) => item.panelId ? null : (
        <div
          key={item.id}
          id={`${base}-panel-${i}`}
          role="tabpanel"
          aria-labelledby={`${base}-tab-${i}`}
          hidden={current !== item.id}
          tabIndex={0}
        >
          {item.content ?? (current === item.id ? children : null)}
        </div>
      ))}
    </div>
  )
}
