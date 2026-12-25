import {
  cloneElement,
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { MenuSurface, focusWithoutRing, isMobileDevice } from '@seekbuddy/dsh-ui'
import { Button, type ButtonProps } from './Button'
import { FieldReset } from './Field'
import { useControllableState } from '../hooks/useControllableState'
import { useFloating } from '../hooks/useFloating'
import { cls, mergeRefs } from '../utils'
import shared from '../styles/shared.module.css'
import s from './Popover.module.css'

export type PopoverTriggerProps = {
  ref: (node: HTMLElement | null) => void
  id?: string
  popoverTarget: string
  'aria-haspopup': 'dialog'
  'aria-expanded': boolean
  'data-open': true | undefined
  disabled?: boolean
}

type TriggerElement = ReactElement<{
  ref?: Ref<HTMLElement>
  popoverTarget?: string
  'aria-haspopup'?: 'dialog'
  'aria-expanded'?: boolean
  'data-open'?: boolean
  disabled?: boolean
}>

export type PopoverProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'title' | 'type' | 'children'
> & {
  label: string
  children: ReactNode
  title?: ReactNode
  description?: ReactNode
  footer?: ReactNode
  trigger?: TriggerElement | ((props: PopoverTriggerProps) => ReactNode)
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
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
export const Popover = forwardRef<HTMLButtonElement, PopoverProps>(function Popover(
  {
    label,
    children,
    title,
    description,
    footer,
    trigger,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    disabled,
    variant = 'outline',
    size = 'md',
    icon,
    side = 'bottom',
    align = 'start',
    id: idProp,
    className,
    contentClassName,
    ...rest
  },
  ref,
) {
  const popId = useId()
  const anchor = useRef<HTMLElement | null>(null)
  const popup = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })

  const effectiveOpen = open && !disabled
  const effectiveOpenRef = useRef(effectiveOpen)
  effectiveOpenRef.current = effectiveOpen

  useEffect(() => {
    const node = popup.current
    const button = anchor.current
    if (!node) return
    if (button) button.setAttribute('popovertarget', popId)
    function onToggle() {
      const isOpen = !!node && node.matches(':popover-open')
      setOpen(isOpen)
      if (openProp !== undefined && node) {
        requestAnimationFrame(() => {
          if (!node.isConnected) return
          const desired = effectiveOpenRef.current
          const actual = node.matches(':popover-open')
          if (desired && !actual) node.showPopover()
          else if (!desired && actual) node.hidePopover()
        })
      }
    }
    node.addEventListener('toggle', onToggle)
    return () => node.removeEventListener('toggle', onToggle)
  }, [popId, setOpen, openProp])

  useLayoutEffect(() => {
    const node = popup.current
    if (!node) return
    const isDomOpen = node.matches(':popover-open')
    if (effectiveOpen && !isDomOpen && node.isConnected) {
      node.showPopover()
    } else if (!effectiveOpen && isDomOpen) {
      node.hidePopover()
    }
  }, [effectiveOpen])

  useFloating({
    open: effectiveOpen,
    anchorRef: anchor,
    floatingRef: popup,
    side,
    align,
    gap: 4,
    margin: 12,
    onEscape: () => {
      setOpen(false)
      if (anchor.current) focusWithoutRing(anchor.current, { preventScroll: true })
    },
  })

  useLayoutEffect(() => {
    if (!effectiveOpen) return
    const node = popup.current
    if (!node) return
    const first = node.querySelector<HTMLElement>(
      'input:enabled:not([type="hidden"]), textarea:enabled, select:enabled, button:enabled, a[href], [tabindex="0"]',
    )
    const isTextField =
      first instanceof HTMLInputElement || first instanceof HTMLTextAreaElement
    const target = isMobileDevice() && isTextField ? node : (first ?? node)
    if (!node.contains(node.ownerDocument.activeElement)) {
      focusWithoutRing(target, { preventScroll: true })
    }
  }, [effectiveOpen])

  const mergedAnchorRef = mergeRefs<HTMLElement>(anchor, ref as Ref<HTMLElement>)

  let triggerNode: ReactNode
  if (typeof trigger === 'function') {
    triggerNode = trigger({
      ref: mergedAnchorRef,
      id: idProp,
      popoverTarget: popId,
      'aria-haspopup': 'dialog',
      'aria-expanded': effectiveOpen,
      'data-open': effectiveOpen || undefined,
      disabled,
    })
  } else if (trigger) {
    triggerNode = cloneElement(trigger, {
      ref: mergeRefs(anchor, ref as Ref<HTMLElement>, trigger.props.ref),
      popoverTarget: popId,
      'aria-haspopup': 'dialog',
      'aria-expanded': effectiveOpen,
      'data-open': effectiveOpen || undefined,
      disabled: disabled ?? trigger.props.disabled,
    })
  } else {
    triggerNode = (
      <Button
        type="button"
        {...rest}
        ref={mergeRefs(anchor as Ref<HTMLButtonElement>, ref)}
        id={idProp}
        popoverTarget={popId}
        variant={variant}
        size={size}
        icon={icon}
        data-variant={variant}
        data-open={effectiveOpen || undefined}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={effectiveOpen}
        className={cls(s.popoverTrigger, className)}
      >
        {label}
      </Button>
    )
  }

  return (
    <>
      {triggerNode}
      <div
        ref={popup}
        popover="auto"
        id={popId}
        role="dialog"
        aria-label={label}
        className={shared.popShell}
        tabIndex={-1}
      >
        {effectiveOpen && (
          <FieldReset>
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
          </FieldReset>
        )}
      </div>
    </>
  )
})
