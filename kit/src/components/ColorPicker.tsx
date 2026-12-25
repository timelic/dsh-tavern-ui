import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
} from 'react'
import { Input, MenuSurface, focusWithoutRing } from '@seekbuddy/dsh-ui'
import { useField } from './Field'
import { Icon } from './Icon'
import { useControllableState } from '../hooks/useControllableState'
import { useFloating } from '../hooks/useFloating'
import { cls, mergeIds, mergeRefs } from '../utils'
import shared from '../styles/shared.module.css'
import s from './ColorPicker.module.css'

const HEX_RE = /^#[0-9a-f]{6}$/i

export const DEFAULT_COLOR_SWATCHES = [
  '#4d6bfe',
  '#3b82f6',
  '#0ea5e9',
  '#14b8a6',
  '#22c55e',
  '#eab308',
  '#f97316',
  '#ef4444',
  '#ec4899',
  '#a855f7',
  '#8b5cf6',
  '#64748b',
]

export type ColorPickerProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'value' | 'defaultValue' | 'onChange' | 'type' | 'children'
> & {
  /** Controlled `#RRGGBB` value, or `null` / `''` when using automatic color. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (color: string | null) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Accessible name, e.g. "角色台词颜色". Optional when nested inside `<Field>`. */
  label?: string
  /** Optional swatch palette (`#RRGGBB` strings). */
  swatches?: string[]
  /** Allow clearing back to automatic color. */
  allowAuto?: boolean
  /** Preview color shown when value is automatic. */
  autoColor?: string
  autoLabel?: string
  align?: 'start' | 'end' | 'auto'
  disabled?: boolean
  className?: string
}

type EyeDropperCtor = new () => { open: () => Promise<{ sRGBHex: string }> }

export const ColorPicker = forwardRef<HTMLButtonElement, ColorPickerProps>(function ColorPicker(
  {
    value,
    defaultValue = null,
    onValueChange,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    label,
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledByProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
    'aria-required': ariaRequiredProp,
    id: idProp,
    swatches = DEFAULT_COLOR_SWATCHES,
    allowAuto = true,
    autoColor = '#4d6bfe',
    autoLabel = '自动',
    align = 'auto',
    disabled: disabledProp,
    className,
    ...rest
  },
  ref,
) {
  const field = useField()
  const isDisabled = disabledProp ?? field?.disabled ?? false

  const [rawCurrent, setCurrent] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  })
  const current = rawCurrent || ''

  const [open, setOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const [hexDraft, setHexDraft] = useState(current)
  const [hexError, setHexError] = useState('')

  const popId = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const popRef = useRef<HTMLDivElement>(null)

  const effectiveOpen = open && !isDisabled
  const effectiveOpenRef = useRef(effectiveOpen)
  effectiveOpenRef.current = effectiveOpen
  const effective = current || autoColor
  const hasEyeDropper =
    typeof window !== 'undefined' &&
    typeof (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper === 'function'

  useEffect(() => {
    setHexDraft(current)
    setHexError('')
  }, [current, effectiveOpen])

  useEffect(() => {
    const pop = popRef.current
    if (!pop) return
    const onToggle = () => {
      const isOpen = pop.matches(':popover-open')
      setOpen(isOpen)
      if (openProp !== undefined) {
        requestAnimationFrame(() => {
          if (!pop.isConnected) return
          const desired = effectiveOpenRef.current
          const actual = pop.matches(':popover-open')
          if (desired && !actual) pop.showPopover()
          else if (!desired && actual) pop.hidePopover()
        })
      }
    }
    pop.addEventListener('toggle', onToggle)
    return () => pop.removeEventListener('toggle', onToggle)
  }, [setOpen, openProp])

  useLayoutEffect(() => {
    const pop = popRef.current
    if (!pop) return
    const isDomOpen = pop.matches(':popover-open')
    if (effectiveOpen && !isDomOpen && pop.isConnected) {
      pop.showPopover()
    } else if (!effectiveOpen && isDomOpen) {
      pop.hidePopover()
    }
  }, [effectiveOpen])

  useFloating({
    open: effectiveOpen,
    anchorRef: triggerRef,
    floatingRef: popRef,
    side: 'bottom',
    align,
    gap: 6,
    margin: 12,
    onEscape: () => {
      setOpen(false)
      if (triggerRef.current) focusWithoutRing(triggerRef.current, { preventScroll: true })
    },
  })

  function pick(next: string | null) {
    if ((next || '') !== current) setCurrent(next)
    setOpen(false)
    if (triggerRef.current) focusWithoutRing(triggerRef.current, { preventScroll: true })
  }

  function submitHex() {
    const trimmed = hexDraft.trim()
    if (!trimmed) {
      if (allowAuto) pick(null)
      else setHexError('请输入 #RRGGBB')
      return
    }
    const normalized = trimmed.startsWith('#') ? trimmed : `#${trimmed}`
    if (!HEX_RE.test(normalized)) {
      setHexError('格式需为 #RRGGBB')
      return
    }
    setHexError('')
    pick(normalized.toLowerCase())
  }

  const resolvedId = idProp ?? field?.id
  const mergedDescribedBy = mergeIds(ariaDescribedByProp, field?.describedBy)
  const resolvedInvalid = ariaInvalidProp ?? (field?.invalid ? true : undefined)
  const isInvalid = resolvedInvalid === true || resolvedInvalid === 'true'
  const resolvedRequired = ariaRequiredProp ?? (field?.required || undefined)
  const resolvedLabelledBy =
    ariaLabelledByProp ?? (!label && !ariaLabelProp ? field?.labelId : undefined)

  return (
    <span className={cls(s.colorWrap, className)}>
      <button
        type="button"
        {...rest}
        ref={mergeRefs(triggerRef, ref)}
        id={resolvedId}
        popoverTarget={popId}
        disabled={isDisabled}
        aria-label={ariaLabelProp ?? (label ? `${label}：${current || autoLabel}` : undefined)}
        aria-labelledby={resolvedLabelledBy}
        aria-describedby={mergedDescribedBy}
        aria-invalid={resolvedInvalid}
        aria-required={resolvedRequired}
        aria-haspopup="dialog"
        aria-expanded={effectiveOpen}
        data-open={effectiveOpen || undefined}
        data-invalid={isInvalid || undefined}
        className={s.colorTrigger}
      >
        <span
          className={s.colorSwatch}
          style={{ '--swatch': effective } as CSSProperties}
          aria-hidden="true"
        />
        <span className={s.colorTriggerText}>{current ? current.toUpperCase() : autoLabel}</span>
      </button>

      <div
        ref={popRef}
        id={popId}
        popover="auto"
        role="dialog"
        aria-label={label ?? ariaLabelProp}
        aria-labelledby={!label && !ariaLabelProp ? resolvedLabelledBy : undefined}
        className={shared.popShell}
      >
        {effectiveOpen && (
          <MenuSurface phase="enter" className={s.colorPop}>
            {allowAuto && (
              <button
                type="button"
                className={s.colorAutoRow}
                aria-pressed={!current}
                onClick={() => pick(null)}
              >
                <span
                  className={s.colorSwatch}
                  style={{ '--swatch': autoColor } as CSSProperties}
                  aria-hidden="true"
                />
                <span>{autoLabel}</span>
                {!current && <Icon name="check" size={14} className={shared.optionCheck} />}
              </button>
            )}
            <div className={s.colorPalette} role="group" aria-label="常用颜色">
              {swatches.map((hex) => {
                const active = hex.toLowerCase() === current.toLowerCase()
                return (
                  <button
                    key={hex}
                    type="button"
                    className={s.colorCell}
                    aria-label={label ? `${label} ${hex}` : hex}
                    aria-pressed={active}
                    data-selected={active || undefined}
                    style={{ '--swatch': hex } as CSSProperties}
                    onClick={() => pick(hex.toLowerCase())}
                  />
                )
              })}
            </div>
            <div className={s.colorHexRow}>
              <Input
                value={hexDraft}
                maxLength={7}
                placeholder="#RRGGBB"
                aria-label={label ? `${label}色值` : '十六进制色值'}
                aria-invalid={hexError ? true : undefined}
                onChange={(event) => {
                  setHexDraft(event.target.value)
                  setHexError('')
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') {
                    event.preventDefault()
                    submitHex()
                  }
                }}
                onBlur={() => {
                  if (hexDraft.trim() && hexDraft.trim().toLowerCase() !== current.toLowerCase()) {
                    submitHex()
                  }
                }}
              />
              {hasEyeDropper && (
                <button
                  type="button"
                  className={s.colorDropper}
                  title="从屏幕取色"
                  aria-label="从屏幕取色"
                  onClick={() => {
                    const Ctor = (window as unknown as { EyeDropper: EyeDropperCtor }).EyeDropper
                    new Ctor()
                      .open()
                      .then((res) => pick(res.sRGBHex.toLowerCase()))
                      .catch(() => {})
                  }}
                >
                  <Icon name="sparkle" size={14} />
                </button>
              )}
            </div>
            {hexError && (
              <div className={shared.fieldError} role="alert">
                {hexError}
              </div>
            )}
          </MenuSurface>
        )}
      </div>
    </span>
  )
})
