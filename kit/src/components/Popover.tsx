import {
  cloneElement,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { MenuSurface, focusWithoutRing, isMobileDevice } from '@seekbuddy/dsh-ui'
import { Button, type ButtonProps } from './Button'
import { cls, mergeRefs } from '../utils'
import s from '../Tavern.module.css'

type TriggerElement = ReactElement<{
  ref?: Ref<HTMLElement>
  'aria-haspopup'?: 'dialog'
  'aria-expanded'?: boolean
  disabled?: boolean
}>

export type PopoverProps = {
  label: string
  children: ReactNode
  title?: ReactNode
  description?: ReactNode
  footer?: ReactNode
  trigger?: TriggerElement
  disabled?: boolean
  variant?: ButtonProps['variant']
  size?: ButtonProps['size']
  icon?: ReactNode
  side?: 'bottom' | 'top'
  align?: 'start' | 'end'
  className?: string
  contentClassName?: string
}

// Uses the native popover top layer for clipping & light-dismiss while delegating
// frosted glass rendering and macOS vibrancy backing to upstream DSH MenuSurface.
export function Popover({
  label,
  children,
  title,
  description,
  footer,
  trigger,
  disabled,
  variant = 'outline',
  size = 'md',
  icon,
  side = 'bottom',
  align = 'start',
  className,
  contentClassName,
}: PopoverProps) {
  const id = useId()
  const anchor = useRef<HTMLElement | null>(null)
  const popup = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const node = popup.current
    const button = anchor.current
    if (!node || !button) return
    button.setAttribute('popovertarget', id)
    function onToggle() {
      setOpen(!!node && node.matches(':popover-open'))
    }
    node.addEventListener('toggle', onToggle)
    return () => node.removeEventListener('toggle', onToggle)
  }, [id])

  useLayoutEffect(() => {
    if (!open) return
    const node = popup.current
    const button = anchor.current
    if (!node || !button) return

    function position() {
      if (!node || !button || !node.matches(':popover-open')) return
      const margin = 12
      const gap = 4
      const r = button.getBoundingClientRect()
      const desiredLeft = align === 'end' ? r.right - node.offsetWidth : r.left
      node.style.left = Math.max(margin, Math.min(desiredLeft, innerWidth - node.offsetWidth - margin)) + 'px'
      const fitsBelow = r.bottom + node.offsetHeight + margin + gap <= innerHeight
      const fitsAbove = r.top - node.offsetHeight - gap >= margin
      const placeAbove = side === 'top' ? fitsAbove || !fitsBelow : !fitsBelow && fitsAbove
      const top = placeAbove ? r.top - node.offsetHeight - gap : r.bottom + gap
      node.style.top = Math.max(margin, Math.min(innerHeight - node.offsetHeight - margin, top)) + 'px'
    }

    position()
    const observer = new ResizeObserver(position)
    observer.observe(node)
    observer.observe(button)
    window.addEventListener('resize', position)
    window.addEventListener('scroll', position, true)

    const first = node.querySelector<HTMLElement>(
      'input:enabled:not([type="hidden"]), textarea:enabled, select:enabled, button:enabled, a[href], [tabindex="0"]',
    )
    const isTextField =
      first instanceof HTMLInputElement || first instanceof HTMLTextAreaElement
    const target = isMobileDevice() && isTextField ? node : (first ?? node)
    if (!node.contains(document.activeElement)) focusWithoutRing(target, { preventScroll: true })

    return () => {
      observer.disconnect()
      window.removeEventListener('resize', position)
      window.removeEventListener('scroll', position, true)
    }
  }, [align, open, side])

  useEffect(() => {
    if (disabled && popup.current?.matches(':popover-open')) popup.current.hidePopover()
  }, [disabled])

  const triggerNode = trigger ? (
    cloneElement(trigger, {
      ref: mergeRefs(anchor, trigger.props.ref),
      'aria-haspopup': 'dialog',
      'aria-expanded': open && !disabled,
      disabled: disabled ?? trigger.props.disabled,
    })
  ) : (
    <Button
      type="button"
      ref={anchor as Ref<HTMLButtonElement>}
      variant={variant}
      size={size}
      icon={icon}
      data-variant={variant}
      disabled={disabled}
      aria-haspopup="dialog"
      aria-expanded={open && !disabled}
      className={cls(s.popoverTrigger, className)}
    >
      {label}
    </Button>
  )

  return (
    <>
      {triggerNode}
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
          if (anchor.current) focusWithoutRing(anchor.current, { preventScroll: true })
        }}
        className={s.popShell}
        tabIndex={-1}
      >
        {open && (
          <MenuSurface phase="enter" className={cls(s.pop, contentClassName)}>
            {(title || description) && (
              <div className={s.popHeader}>
                {title && <div className={s.popTitle}>{title}</div>}
                {description && <div className={s.popDesc}>{description}</div>}
              </div>
            )}
            <div className={s.popBody}>{children}</div>
            {footer && <div className={s.popFooter}>{footer}</div>}
          </MenuSurface>
        )}
      </div>
    </>
  )
}
