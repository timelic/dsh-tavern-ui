import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
} from 'react'
import { Input } from './Input'
import { FieldReset } from './Field'
import { Portal } from '../overlay/Portal'
import { Icon } from './Icon'
import { useControllableState } from '../hooks/useControllableState'
import { useFieldControl } from '../hooks/useFieldControl'
import { useFloating } from '../hooks/useFloating'
import { useTavernLocale } from '../locale'
import { cls, mergeRefs } from '../utils'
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
    autoLabel,
    align = 'auto',
    disabled: disabledProp,
    className,
    onClick,
    ...rest
  },
  ref,
) {
  const locale = useTavernLocale()
  const resolvedAutoLabel = autoLabel ?? locale.colorAuto
  const [rawCurrent, setCurrent] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: onValueChange,
  })
  const current = rawCurrent || ''

  const fieldControl = useFieldControl({
    id: idProp,
    disabled: disabledProp,
    label,
    ariaLabel:
      ariaLabelProp ?? (label ? locale.colorTriggerLabel(label, current || resolvedAutoLabel) : undefined),
    'aria-label': ariaLabelProp,
    'aria-labelledby': ariaLabelledByProp,
    'aria-describedby': ariaDescribedByProp,
    'aria-invalid': ariaInvalidProp,
    'aria-required': ariaRequiredProp,
  })
  const isDisabled = fieldControl.disabled

  const [hexDraft, setHexDraft] = useState(current)
  const [hexErrorKind, setHexErrorKind] = useState<'required' | 'invalid' | null>(null)
  const hexError =
    hexErrorKind === 'required'
      ? locale.colorHexRequired
      : hexErrorKind === 'invalid'
        ? locale.colorHexInvalid
        : ''

  const triggerRef = useRef<HTMLButtonElement>(null)
  const popRef = useRef<HTMLDivElement>(null)

  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen && !isDisabled,
    onChange: onOpenChange,
  })
  const effectiveOpen = open && !isDisabled
  useEffect(() => {
    if (isDisabled && openProp === undefined && open) setOpen(false)
  }, [isDisabled, open, openProp, setOpen])
  const popId = useId()
  const effective = current || autoColor
  const hasEyeDropper =
    typeof window !== 'undefined' &&
    typeof (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper === 'function'

  useEffect(() => {
    setHexDraft(current)
    setHexErrorKind(null)
  }, [current, effectiveOpen])

  useFloating({
    open: effectiveOpen,
    anchorRef: triggerRef,
    floatingRef: popRef,
    side: 'bottom',
    align,
    gap: 6,
    margin: 12,
    onClose: (reason) => {
      setOpen(false)
      if (reason === 'escape') triggerRef.current?.focus({ preventScroll: true })
    },
  })

  function pick(next: string | null) {
    if ((next || '') !== current) setCurrent(next)
    setOpen(false)
    if (triggerRef.current) triggerRef.current.focus({ preventScroll: true })
  }

  function submitHex() {
    const trimmed = hexDraft.trim()
    if (!trimmed) {
      if (allowAuto) pick(null)
      else setHexErrorKind('required')
      return
    }
    const normalized = trimmed.startsWith('#') ? trimmed : `#${trimmed}`
    if (!HEX_RE.test(normalized)) {
      setHexErrorKind('invalid')
      return
    }
    setHexErrorKind(null)
    pick(normalized.toLowerCase())
  }

  return (
    <span className={cls(s.colorWrap, className)}>
      <button
        type="button"
        {...rest}
        ref={mergeRefs(triggerRef, ref)}
        {...fieldControl.controlProps}
        disabled={isDisabled}
        aria-haspopup="dialog"
        aria-expanded={effectiveOpen}
        data-open={effectiveOpen || undefined}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) setOpen(!effectiveOpen)
        }}
        className={s.colorTrigger}
      >
        <span
          className={s.colorSwatch}
          style={{ '--swatch': effective } as CSSProperties}
          aria-hidden="true"
        />
        <span className={s.colorTriggerText}>{current ? current.toUpperCase() : resolvedAutoLabel}</span>
      </button>

      {effectiveOpen && (
        <Portal>
          <div
            ref={popRef}
            id={popId}
            role="dialog"
            {...fieldControl.surfaceLabelProps}
            className={cls(shared.popShell, shared.surface, s.colorPop)}
          >
            <FieldReset>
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
                  <span>{resolvedAutoLabel}</span>
                  {!current && <Icon name="check" size={14} className={shared.optionCheck} />}
                </button>
              )}
              <div className={s.colorPalette} role="group" aria-label={locale.colorPaletteLabel}>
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
                  aria-label={locale.colorHexLabel(label)}
                  aria-invalid={hexError ? true : undefined}
                  onChange={(event) => {
                    setHexDraft(event.target.value)
                    setHexErrorKind(null)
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
                    title={locale.pickColorFromScreen}
                    aria-label={locale.pickColorFromScreen}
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
            </FieldReset>
          </div>
        </Portal>
      )}
    </span>
  )
})
