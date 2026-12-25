import {
  cloneElement,
  forwardRef,
  useId,
  useEffect,
  useLayoutEffect,
  useRef,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react'
import { Button, type ButtonProps } from './Button'
import { FieldReset } from './Field'
import { Sheet } from './Sheet'
import { useControllableState } from '../hooks/useControllableState'
import { useFloating } from '../hooks/useFloating'
import { useViewport } from '../hooks/useViewport'
import { Portal } from '../overlay/Portal'
import { cls, mergeRefs } from '../utils'
import shared from '../styles/shared.module.css'
import s from './Popover.module.css'
export type PopoverTriggerProps = {
  ref: (node: HTMLElement | null) => void
  id?: string
  popoverTarget?: string
  onClick: (event: MouseEvent<HTMLElement>) => void
  'aria-haspopup': 'dialog'
  'aria-expanded': boolean
  'data-open': true | undefined
  disabled?: boolean
}
type TriggerElement = ReactElement<{
  ref?: Ref<HTMLElement>
  onClick?: (event: MouseEvent<HTMLElement>) => void
  'aria-haspopup'?: 'dialog'
  'aria-expanded'?: boolean
  'data-open'?: boolean
  disabled?: boolean
}>
export type PopoverProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title' | 'type' | 'children'> & {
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
    onClick,
    ...rest
  },
  ref,
) {
  const anchor = useRef<HTMLElement | null>(null)
  const popup = useRef<HTMLDivElement>(null)
  const popId = useId()
  const { isPhone } = useViewport()
  const [open, setOpen] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen && !disabled,
    onChange: onOpenChange,
  })
  const effectiveOpen = open && !disabled
  useEffect(() => {
    if (disabled && openProp === undefined && open) setOpen(false)
  }, [disabled, open, openProp, setOpen])
  useFloating({
    open: effectiveOpen && !isPhone,
    anchorRef: anchor,
    floatingRef: popup,
    side,
    align,
    gap: 4,
    margin: 12,
    onClose: (reason) => {
      setOpen(false)
      if (reason === 'escape') anchor.current?.focus({ preventScroll: true })
    },
  })
  useLayoutEffect(() => {
    if (effectiveOpen && !isPhone) {
      const node = popup.current
      const first = node?.querySelector<HTMLElement>(
        'input:enabled:not([type="hidden"]), textarea:enabled, select:enabled, button:enabled, a[href], [tabindex="0"]',
      )
      ;(first ?? node)?.focus({ preventScroll: true })
    }
  }, [effectiveOpen, isPhone])
  const toggle = (event: MouseEvent<HTMLElement>) => {
    if (!event.defaultPrevented && !disabled) setOpen(!effectiveOpen)
  }
  const triggerProps: PopoverTriggerProps = {
    ref: mergeRefs<HTMLElement>(anchor, ref as Ref<HTMLElement>),
    id: idProp,
    onClick: toggle,
    'aria-haspopup': 'dialog',
    'aria-expanded': effectiveOpen,
    'data-open': effectiveOpen || undefined,
    disabled,
  }
  let triggerNode: ReactNode
  if (typeof trigger === 'function') triggerNode = trigger(triggerProps)
  else if (trigger)
    triggerNode = cloneElement(trigger, {
      ...triggerProps,
      ref: mergeRefs(anchor, ref as Ref<HTMLElement>, trigger.props.ref),
      disabled: disabled ?? trigger.props.disabled,
      onClick: (event) => {
        trigger.props.onClick?.(event)
        toggle(event)
      },
    })
  else
    triggerNode = (
      <Button
        type="button"
        {...rest}
        ref={mergeRefs(anchor as Ref<HTMLButtonElement>, ref)}
        id={idProp}
        variant={variant}
        size={size}
        icon={icon}
        data-variant={variant}
        data-open={effectiveOpen || undefined}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={effectiveOpen}
        className={cls(s.popoverTrigger, className)}
        onClick={(event) => {
          onClick?.(event)
          toggle(event)
        }}
      >
        {label}
      </Button>
    )
  return (
    <>
      {triggerNode}
      {isPhone ? (
        <Sheet
          open={effectiveOpen}
          onClose={() => setOpen(false)}
          side="bottom"
          title={title ?? label}
          description={description}
          footer={footer}
          className={contentClassName}
        >
          <FieldReset>{children}</FieldReset>
        </Sheet>
      ) : (
        effectiveOpen && (
          <Portal>
            <div
              ref={popup}
              id={popId}
              role="dialog"
              aria-label={label}
              tabIndex={-1}
              className={cls(shared.popShell, shared.surface, s.pop, contentClassName)}
            >
              <FieldReset>
                {(title || description) && (
                  <div className={s.popHeader}>
                    {title && <div className={s.popTitle}>{title}</div>}
                    {description && <div className={s.popDesc}>{description}</div>}
                  </div>
                )}
                <div className={s.popBody}>{children}</div>
                {footer && <div className={s.popFooter}>{footer}</div>}
              </FieldReset>
            </div>
          </Portal>
        )
      )}
    </>
  )
})
