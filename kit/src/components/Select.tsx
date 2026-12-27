import {
  forwardRef,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ComponentProps,
  type ReactNode,
} from 'react'
import { Menu } from './Menu'
import { Icon } from './Icon'
import { useControllableState } from '../hooks/useControllableState'
import { useFieldControl } from '../hooks/useFieldControl'
import { useTavernLocale } from '../locale'
import { cls, mergeRefs, openWithArrow } from '../utils'
import shared from '../styles/shared.module.css'
import s from './Select.module.css'

export type SelectOption =
  | string
  | {
      id: string
      value?: string
      label: string
      description?: string
      icon?: ReactNode
      disabled?: boolean
      group?: string
    }
  | {
      value: string
      id?: string
      label: string
      description?: string
      icon?: ReactNode
      disabled?: boolean
      group?: string
    }

type NormalizedSelectOption = {
  id: string
  label: string
  description?: string
  icon?: ReactNode
  disabled?: boolean
  group?: string
}

export type SelectProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'children'
> & {
  label?: string
  'aria-label'?: string
  options: readonly SelectOption[]
  value?: string
  defaultValue?: string
  placeholder?: string
  onValueChange?: (value: string) => void
  /** @deprecated Use `onValueChange` instead. Fallback when `onValueChange` is not provided. */
  onChange?: (value: string) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  name?: string
  variant?: 'filled' | 'ghost' | 'outline'
  size?: 'sm' | 'md'
  align?: 'start' | 'end'
  dense?: boolean
  maxVisibleRows?: number
  searchable?: boolean
  searchPlaceholder?: string
  emptyMessage?: string
  emptyText?: string
  fullWidth?: boolean
  className?: string
}

export const Select = forwardRef<HTMLButtonElement, SelectProps>(function Select(
  {
    label,
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledByProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
    'aria-required': ariaRequiredProp,
    id: idProp,
    options,
    value,
    defaultValue,
    placeholder,
    onChange,
    onValueChange,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    disabled: disabledProp,
    name,
    variant = 'filled',
    size = 'md',
    align = 'end',
    dense,
    maxVisibleRows,
    searchable = false,
    searchPlaceholder,
    emptyMessage,
    emptyText,
    fullWidth = false,
    className,
    onClick,
    onKeyDown,
    ...rest
  },
  ref,
) {
  const locale = useTavernLocale()
  const resolvedPlaceholder = placeholder ?? locale.selectPlaceholder
  const resolvedSearchPlaceholder = searchPlaceholder ?? locale.searchOptionsPlaceholder
  const normalized = useMemo<NormalizedSelectOption[]>(
    () =>
      options.map((option) =>
        typeof option === 'string'
          ? { id: option, label: option }
          : {
              id: option.id ?? option.value!,
              label: option.label,
              description: option.description,
              icon: option.icon,
              disabled: option.disabled,
              group: option.group,
            },
      ),
    [options],
  )

  const valueChangeHandler = onValueChange ?? onChange
  const handleSelectedChange = useCallback(
    (next: string | undefined) => {
      if (next === undefined) return
      valueChangeHandler?.(next)
    },
    [valueChangeHandler],
  )

  const [selected, setSelected] = useControllableState<string | undefined>({
    value,
    defaultValue,
    onChange: handleSelectedChange,
  })
  const [open, setOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const [query, setQuery] = useState('')

  const current =
    normalized.find((item) => item.id === selected) ??
    (value === undefined ? normalized.find((item) => !item.disabled) : undefined)
  const fieldControl = useFieldControl({
    id: idProp,
    disabled: disabledProp,
    label,
    ariaLabel: ariaLabelProp
      ? ariaLabelProp
      : label
        ? label + ' · ' + (current?.label ?? resolvedPlaceholder)
        : undefined,
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledByProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
    'aria-required': ariaRequiredProp,
  })
  const isDisabled = fieldControl.disabled
  const inactive = isDisabled || !normalized.some((item) => !item.disabled)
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
  }, [defaultValue, value, setSelected, setOpen])

  useEffect(() => {
    if (inactive && open) setOpen(false)
  }, [inactive, open, setOpen])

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

    const entries: NonNullable<ComponentProps<typeof Menu>['items']>[number][] = []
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

  const resolvedEmptyMessage = emptyMessage ?? emptyText ?? locale.noMatchingItems

  return (
    <>
      {name && current && (
        <input type="hidden" name={name} disabled={inactive || current.disabled} value={current.id} />
      )}
      <Menu
        menuLabel={label}
        className={cls(shared.menuAnchor, fullWidth && s.selectFull, className)}
        open={expanded}
        onClose={close}
        items={menuItems}
        selectedId={current?.id}
        align={align}
        dense={dense}
        maxVisibleRows={maxVisibleRows}
        minWidthFromAnchor
        sheetTitle={label ?? resolvedPlaceholder}
        search={
          searchable
            ? {
                label: resolvedSearchPlaceholder,
                clearLabel: locale.clear,
                value: query,
                onChange: setQuery,
                emptyMessage: resolvedEmptyMessage,
              }
            : undefined
        }
        onSelect={(id) => {
          close()
          if (id === current?.id) return
          setSelected(id)
        }}
        anchor={
          <button
            type="button"
            {...rest}
            ref={mergeRefs(trigger, ref)}
            {...fieldControl.controlProps}
            className={cls(
              s.trigger,
              variant === 'ghost' && s.triggerGhost,
              variant === 'outline' && s.triggerOutline,
              size === 'sm' && s.triggerSm,
              fullWidth && s.triggerFull,
            )}
            data-placeholder={!current || undefined}
            data-open={expanded || undefined}
            title={rest.title ?? current?.label}
            disabled={inactive}
            aria-haspopup="menu"
            aria-expanded={expanded}
            onKeyDown={(event) => {
              onKeyDown?.(event)
              if (!event.defaultPrevented) openWithArrow(event, open, setOpen)
            }}
            onClick={(event) => {
              onClick?.(event)
              if (!event.defaultPrevented) {
                if (open) close()
                else setOpen(true)
              }
            }}
          >
            {current?.icon && <span className={s.triggerIcon}>{current.icon}</span>}
            <span className={s.triggerValue}>{current?.label ?? resolvedPlaceholder}</span>
            <Icon name="down" size={14} className={cls(shared.chevron, s.triggerChevron)} />
          </button>
        }
      />
    </>
  )
})
