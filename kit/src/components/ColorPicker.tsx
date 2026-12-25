import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react'
import { Input, MenuSurface, focusWithoutRing } from '@seekbuddy/dsh-ui'
import { Icon } from './Icon'
import { cls } from '../utils'
import s from '../Tavern.module.css'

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

export type ColorPickerProps = {
  /** Controlled `#RRGGBB` value, or `null` / `''` when using automatic color. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (color: string | null) => void
  /** Accessible name, e.g. "角色台词颜色". */
  label: string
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

export function ColorPicker({
  value,
  defaultValue = null,
  onValueChange,
  label,
  swatches = DEFAULT_COLOR_SWATCHES,
  allowAuto = true,
  autoColor = '#4d6bfe',
  autoLabel = '自动',
  align = 'auto',
  disabled = false,
  className,
}: ColorPickerProps) {
  const controlled = value !== undefined
  const [uncontrolled, setUncontrolled] = useState<string | null>(defaultValue)
  const current = (controlled ? value : uncontrolled) || ''

  const [open, setOpen] = useState(false)
  const [hexDraft, setHexDraft] = useState(current)
  const [hexError, setHexError] = useState('')

  const id = useId()
  const triggerRef = useRef<HTMLButtonElement>(null)
  const popRef = useRef<HTMLDivElement>(null)

  const effective = current || autoColor
  const hasEyeDropper =
    typeof window !== 'undefined' &&
    typeof (window as unknown as { EyeDropper?: EyeDropperCtor }).EyeDropper === 'function'

  useEffect(() => {
    setHexDraft(current)
    setHexError('')
  }, [current, open])

  useEffect(() => {
    const pop = popRef.current
    if (!pop) return
    const onToggle = () => setOpen(pop.matches(':popover-open'))
    pop.addEventListener('toggle', onToggle)
    return () => pop.removeEventListener('toggle', onToggle)
  }, [])

  useLayoutEffect(() => {
    const pop = popRef.current
    const trigger = triggerRef.current
    if (!open || !pop || !trigger) return
    const place = () => {
      if (!pop.matches(':popover-open')) return
      const rect = trigger.getBoundingClientRect()
      const margin = 12
      const gap = 6
      const fitsBelow = rect.bottom + gap + pop.offsetHeight + margin <= innerHeight
      const top = fitsBelow
        ? rect.bottom + gap
        : Math.max(margin, rect.top - gap - pop.offsetHeight)
      const popWidth = pop.offsetWidth
      const preferEnd =
        align === 'end' ||
        (align === 'auto' &&
          (rect.left + popWidth > innerWidth - margin ||
            rect.left + rect.width / 2 > innerWidth * 0.55))
      const desiredLeft = preferEnd ? rect.right - popWidth : rect.left
      const left = Math.max(margin, Math.min(desiredLeft, innerWidth - popWidth - margin))
      pop.style.left = `${left}px`
      pop.style.top = `${top}px`
    }
    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open])

  function pick(next: string | null) {
    if (!controlled) setUncontrolled(next)
    if ((next || '') !== current) onValueChange?.(next)
    if (popRef.current?.matches(':popover-open')) popRef.current.hidePopover()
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

  return (
    <span className={cls(s.colorWrap, className)}>
      <button
        ref={triggerRef}
        type="button"
        popoverTarget={id}
        disabled={disabled}
        aria-label={`${label}：${current || autoLabel}`}
        aria-haspopup="dialog"
        aria-expanded={open}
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
        id={id}
        popover="auto"
        role="dialog"
        aria-label={label}
        className={s.popShell}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            event.preventDefault()
            event.stopPropagation()
            event.currentTarget.hidePopover()
            if (triggerRef.current) focusWithoutRing(triggerRef.current, { preventScroll: true })
          }
        }}
      >
        {open && (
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
                {!current && <Icon name="check" size={14} className={s.comboCheck} />}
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
                    aria-label={`${label} ${hex}`}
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
                aria-label={`${label}色值`}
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
              <div className={s.chipError} role="alert">
                {hexError}
              </div>
            )}
          </MenuSurface>
        )}
      </div>
    </span>
  )
}
