import { forwardRef, useState, useEffect, useId, useRef, type ComponentProps, type ReactNode } from 'react'
import { Button as NativeButton, Input, Menu } from '@seekbuddy/dsh-ui'
import { Card } from '@seekbuddy/dsh-ui/seekbuddy/card'
import { Spinner } from '@seekbuddy/dsh-ui/seekbuddy/spinner'
import {
  IconSearchOutlineRegular,
  IconPlusOutlineRegular,
  IconCheckOutlineRegular,
  IconCloseOutlineRegular,
  IconSettingsOutlineRegular,
  IconChevronDownOutlineRegular,
  IconEditOutlineRegular,
  IconCopyOutlineRegular,
  IconRefreshOutlineRegular,
  IconTrashOutlineRegular,
  IconWarningOutlineRegular,
} from '@seekbuddy/dsh-ui/icons'
import s from './Tavern.module.css'

export { Card, Input, Menu, Spinner }
export {
  Toast,
  StateDot,
  ShortcutKeys,
  writeClipboard,
  Switch,
  Checkbox,
  SegmentedControl,
  Tooltip,
  Tag as Badge,
  Modal as Dialog,
} from '@seekbuddy/dsh-ui'
export { Empty as EmptyState } from '@seekbuddy/dsh-ui/seekbuddy/empty'

const icons = {
  search: IconSearchOutlineRegular,
  plus: IconPlusOutlineRegular,
  check: IconCheckOutlineRegular,
  close: IconCloseOutlineRegular,
  settings: IconSettingsOutlineRegular,
  down: IconChevronDownOutlineRegular,
  edit: IconEditOutlineRegular,
  copy: IconCopyOutlineRegular,
  refresh: IconRefreshOutlineRegular,
  trash: IconTrashOutlineRegular,
  warning: IconWarningOutlineRegular,
}
export type IconName = keyof typeof icons
export const iconNames = Object.keys(icons) as IconName[]
export function Icon({ name, size = 16, label }: { name: IconName; size?: number; label?: string }) {
  const Glyph = icons[name]
  return (
    <span className={s.icon} role={label ? 'img' : undefined} aria-label={label} aria-hidden={!label}>
      <Glyph size={size} />
    </span>
  )
}

export type ButtonProps = ComponentProps<typeof NativeButton> & { loading?: boolean }
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { loading = false, disabled, icon, ...props },
  ref,
) {
  return (
    <NativeButton
      ref={ref}
      {...props}
      disabled={disabled || loading}
      aria-busy={loading || props['aria-busy']}
      icon={loading ? <Spinner /> : icon}
    />
  )
})
export const IconButton = forwardRef<
  HTMLButtonElement,
  Omit<ButtonProps, 'icon' | 'children' | 'name'> & { name: IconName; label: string }
>(function IconButton({ label, name, ...props }, ref) {
  return <Button ref={ref} title={label} {...props} aria-label={label} icon={<Icon name={name} />} />
})
export const SearchInput = forwardRef<
  HTMLInputElement,
  Omit<ComponentProps<typeof Input>, 'type' | 'icon'> & { label: string }
>(function SearchInput({ label, ...props }, ref) {
  return (
    <Input
      ref={ref}
      type="search"
      aria-label={label}
      placeholder={label}
      {...props}
      icon={<Icon name="search" />}
    />
  )
})
const cls = (base: string, extra = '') => [base, extra].join(' ').trim()
export const Textarea = forwardRef<HTMLTextAreaElement, ComponentProps<'textarea'>>(function Textarea(
  { className, ...props },
  ref,
) {
  return <textarea ref={ref} rows={4} {...props} className={cls(s.field, className)} />
})

function openWithArrow(
  event: React.KeyboardEvent<HTMLButtonElement>,
  open: boolean,
  setOpen: (open: boolean) => void,
) {
  if (!open && event.key === 'ArrowDown') {
    event.preventDefault()
    setOpen(true)
  }
}
export type DropdownProps = Pick<
  ComponentProps<typeof Menu>,
  'items' | 'selectedId' | 'selectedIds' | 'onSelect' | 'align'
> & {
  label: string
  disabled?: boolean
  closeOnSelect?: boolean
}

export function Dropdown({ label, disabled, closeOnSelect = true, onSelect, ...menu }: DropdownProps) {
  const inactive = disabled || !menu.items?.some((item) => !('type' in item) && !item.disabled)
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (inactive) setOpen(false)
  }, [inactive])
  return (
    <Menu
      {...menu}
      className={s.select}
      portal
      autoFocus
      open={open && !inactive}
      onClose={() => setOpen(false)}
      onSelect={(id) => {
        if (closeOnSelect) setOpen(false)
        onSelect?.(id)
      }}
      anchor={
        <Button
          type="button"
          disabled={inactive}
          aria-haspopup="menu"
          aria-expanded={open && !inactive}
          onKeyDown={(event) => openWithArrow(event, open, setOpen)}
          onClick={() => setOpen(!open)}
        >
          <span className={s.caption}>{label}</span> <Icon name="down" />
        </Button>
      }
    />
  )
}

export type SelectProps = {
  'aria-label': string
  options: readonly (string | { id: string; label: string; disabled?: boolean })[]
  value?: string
  defaultValue?: string
  placeholder?: string
  onChange?: (value: string) => void
  disabled?: boolean
  name?: string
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
  className,
}: SelectProps) {
  const items = options.map((option) => (typeof option === 'string' ? { id: option, label: option } : option))
  const [selected, setSelected] = useState(defaultValue)
  const [open, setOpen] = useState(false)
  const current =
    items.find((item) => item.id === (value ?? selected)) ??
    (value === undefined ? items.find((item) => !item.disabled) : undefined)
  const inactive = disabled || !items.some((item) => !item.disabled)
  const trigger = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const form = trigger.current?.form
    if (!form || value !== undefined) return
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented) return
        setSelected(defaultValue)
        setOpen(false)
      })
    }
    form.addEventListener('reset', reset)
    return () => form.removeEventListener('reset', reset)
  }, [defaultValue, value])
  useEffect(() => {
    if (inactive) setOpen(false)
  }, [inactive])
  return (
    <>
      {name && current && (
        <input type="hidden" name={name} disabled={inactive || current.disabled} value={current.id} />
      )}
      <Menu
        className={cls(s.select, className)}
        open={open && !inactive}
        onClose={() => setOpen(false)}
        items={items}
        selectedId={current?.id}
        align="end"
        portal
        autoFocus
        minWidthFromAnchor
        onSelect={(id) => {
          setOpen(false)
          if (id === current?.id) return
          if (value === undefined) setSelected(id)
          onChange?.(id)
        }}
        anchor={
          <button
            type="button"
            ref={trigger}
            className={s.trigger}
            title={current?.label}
            disabled={inactive}
            aria-label={label + ' · ' + (current?.label ?? placeholder)}
            aria-haspopup="menu"
            aria-expanded={open && !inactive}
            onKeyDown={(event) => openWithArrow(event, open, setOpen)}
            onClick={() => setOpen(!open)}
          >
            <span>{current?.label ?? placeholder}</span>
            <Icon name="down" />
          </button>
        }
      />
    </>
  )
}
export const spacing = [0, 4, 8, 12, 16, 20, 24, 32] as const
export type Space = (typeof spacing)[number]
type Layout = ComponentProps<'div'> & { gap?: Space; padding?: Space }
function layout(base: string, { gap, padding, style, className, ...props }: Layout) {
  return <div {...props} className={cls(base, className)} style={{ gap, padding, ...style }} />
}
export const Stack = (props: Layout) => layout(s.stack, props)
export const Inline = (props: Layout) => layout(s.inline, props)
export function Grid({ min = 160, style, ...props }: Layout & { min?: number }) {
  return layout(s.grid, {
    ...props,
    style: { gridTemplateColumns: `repeat(auto-fit,minmax(min(100%,${min}px),1fr))`, ...style },
  })
}
export function Divider() {
  return <hr className={s.divider} />
}
type Row = { title: string; description?: ReactNode; children?: ReactNode }
export function Section({ title, description, children }: Row) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={s.section}>
      <h3 id={id}>{title}</h3>
      {description && <div className={s.note}>{description}</div>}
      <Card padding="none" className={s.group}>
        {children}
      </Card>
    </section>
  )
}
function row({ title, description, children }: Row, heading = false) {
  return (
    <>
      <div>
        {heading ? <h2>{title}</h2> : title}
        {description && <div className={s.note}>{description}</div>}
      </div>
      {children}
    </>
  )
}
export function SettingRow(props: Row) {
  return <div className={s.row}>{row(props)}</div>
}
export function PanelHeader(props: Row) {
  return <header className={s.row}>{row(props, true)}</header>
}
export function ListItem({
  title,
  description,
  children,
  className,
  ...props
}: Row & Omit<ComponentProps<'button'>, 'title'>) {
  return (
    <button type="button" {...props} className={cls(s.item, className)}>
      <span>
        {title}
        {description && <span className={s.note}>{description}</span>}
      </span>
      {children}
    </button>
  )
}
export function Alert({
  tone = 'info',
  children,
}: {
  tone?: 'info' | 'success' | 'warning' | 'error'
  children: ReactNode
}) {
  return (
    <div className={s.alert} data-tone={tone} role={tone === 'error' ? 'alert' : 'status'}>
      {tone !== 'info' && <Icon name={tone === 'success' ? 'check' : 'warning'} />}
      <div>{children}</div>
    </div>
  )
}

// Native top layer handles clipping and outside dismissal. Keep child controls
// out of role=menu, which expects menuitems and owns their keyboard events.
export function Popover({
  label,
  children,
  disabled,
}: {
  label: string
  children: ReactNode
  disabled?: boolean
}) {
  const id = useId(),
    anchor = useRef<HTMLButtonElement>(null)

  const popup = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const node = popup.current,
      button = anchor.current
    if (!node || !button) return
    button.setAttribute('popovertarget', id)
    function position() {
      if (!node || !button || !node.matches(':popover-open')) return
      const r = button.getBoundingClientRect()
      node.style.left = Math.max(8, Math.min(r.left, innerWidth - node.offsetWidth - 8)) + 'px'
      node.style.top =
        Math.max(
          8,
          Math.min(
            innerHeight - node.offsetHeight - 8,
            r.bottom + node.offsetHeight + 8 > innerHeight ? r.top - node.offsetHeight - 6 : r.bottom + 6,
          ),
        ) + 'px'
    }
    const observer = new ResizeObserver(position)
    function stop() {
      observer.disconnect()
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position, true)
    }
    function toggle() {
      stop()
      if (!node || !button || !node.matches(':popover-open')) return
      observer.observe(node)
      observer.observe(button)
      window.addEventListener('resize', position)
      window.addEventListener('scroll', position, true)
      position()
      const first = node.querySelector<HTMLElement>(
        'input:enabled:not([type="hidden"]), textarea:enabled, select:enabled, button:enabled, a[href], [tabindex="0"]',
      )
      if (!node.contains(document.activeElement)) (first ?? node).focus({ preventScroll: true })
    }
    node.addEventListener('toggle', toggle)
    return () => {
      node.removeEventListener('toggle', toggle)
      stop()
    }
  }, [])
  useEffect(() => {
    if (disabled && popup.current?.matches(':popover-open')) popup.current.hidePopover()
  }, [disabled])
  return (
    <>
      <Button type="button" ref={anchor} disabled={disabled} aria-haspopup="dialog">
        {label}
      </Button>
      <div
        ref={popup}
        popover="auto"
        id={id}
        role="dialog"
        aria-label={label}
        onKeyDown={(event) => {
          // Search fields can consume Escape before the browser dismisses the popover.
          if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent.isComposing) return
          event.preventDefault()
          event.stopPropagation()
          event.currentTarget.hidePopover()
          anchor.current?.focus({ preventScroll: true })
        }}
        className={s.pop}
        tabIndex={-1}
      >
        {children}
      </div>
    </>
  )
}
