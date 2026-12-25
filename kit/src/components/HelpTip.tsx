import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type ReactNode,
} from 'react'
import { MenuSurface, focusWithoutRing } from '@seekbuddy/dsh-ui'
import { IconQuestionOutlineRegular } from '@seekbuddy/dsh-ui/icons'
import { useControllableState } from '../hooks/useControllableState'
import { useDismiss } from '../hooks/useDismiss'
import { useFloating } from '../hooks/useFloating'
import { useTavernLocale } from '../locale'
import { cls, mergeIds, mergeRefs } from '../utils'
import shared from '../styles/shared.module.css'
import s from './HelpTip.module.css'

export type HelpTipProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'title' | 'type' | 'children'
> & {
  /** Help text or rich content (links, short lists). */
  children: ReactNode
  /** Accessible label for the `?` button. */
  label?: string
  /** Optional title displayed at the top of the bubble. */
  title?: string
  /** Keep the bubble interactive so users can click links inside it. */
  interactive?: boolean
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  side?: 'top' | 'bottom'
  align?: 'start' | 'center' | 'end'
  className?: string
}

export const HelpTip = forwardRef<HTMLButtonElement, HelpTipProps>(function HelpTip(
  {
    children,
    label,
    title,
    interactive = false,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    side = 'top',
    align = 'center',
    className,
    onClick,
    onFocus,
    onBlur,
    'aria-describedby': ariaDescribedByProp,
    ...rest
  },
  ref,
) {
  const locale = useTavernLocale()
  const resolvedLabel = label ?? locale.viewHelp
  const [open, setOpen] = useControllableState<boolean>({
    value: openProp,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
  })
  const [pinned, setPinned] = useState(false)

  const descId = useId()
  const wrapRef = useRef<HTMLSpanElement>(null)
  const btnRef = useRef<HTMLButtonElement>(null)
  const popRef = useRef<HTMLDivElement>(null)
  const timerRef = useRef<number>(0)

  useEffect(() => () => window.clearTimeout(timerRef.current), [])

  function showHover() {
    window.clearTimeout(timerRef.current)
    setOpen(true)
  }

  function hideHover() {
    if (pinned) return
    window.clearTimeout(timerRef.current)
    if (interactive) {
      timerRef.current = window.setTimeout(() => setOpen(false), 180)
    } else {
      setOpen(false)
    }
  }

  function closeAll(refocus = false) {
    window.clearTimeout(timerRef.current)
    setPinned(false)
    setOpen(false)
    if (refocus && btnRef.current) focusWithoutRing(btnRef.current, { preventScroll: true })
  }

  useDismiss({
    open,
    refs: [wrapRef, popRef],
    onDismiss: () => closeAll(false),
  })

  useFloating({
    open,
    anchorRef: btnRef,
    floatingRef: popRef,
    manualPopover: true,
    side,
    align,
    gap: 6,
    margin: 12,
    onEscape: () => {
      const doc = btnRef.current?.ownerDocument ?? document
      const active = doc.activeElement
      const shouldRefocus = Boolean(
        active && (wrapRef.current?.contains(active) || popRef.current?.contains(active)),
      )
      closeAll(shouldRefocus)
    },
  })

  return (
    <span
      ref={wrapRef}
      className={cls(s.helpTipWrap, className)}
      onMouseEnter={showHover}
      onMouseLeave={hideHover}
    >
      <button
        type="button"
        {...rest}
        ref={mergeRefs(btnRef, ref)}
        className={s.helpTipBtn}
        aria-label={rest['aria-label'] ?? resolvedLabel}
        aria-describedby={mergeIds(ariaDescribedByProp, descId)}
        aria-expanded={open}
        data-open={open || undefined}
        data-pinned={pinned || undefined}
        onClick={(event) => {
          onClick?.(event)
          if (event.defaultPrevented) return
          event.preventDefault()
          event.stopPropagation()
          if (pinned) closeAll(false)
          else {
            window.clearTimeout(timerRef.current)
            setPinned(true)
            setOpen(true)
          }
        }}
        onFocus={(event) => {
          onFocus?.(event)
          try {
            if (event.currentTarget.matches(':focus-visible')) setOpen(true)
          } catch {
            // ignore unsupported selector
          }
        }}
        onBlur={(event) => {
          onBlur?.(event)
          if (pinned) return
          const related = event.relatedTarget as Node | null
          if (interactive && (wrapRef.current?.contains(related) || popRef.current?.contains(related))) {
            return
          }
          setOpen(false)
        }}
      >
        <IconQuestionOutlineRegular size={14} />
      </button>
      <span id={descId} className={shared.srOnly}>
        {children}
      </span>
      <div
        ref={popRef}
        popover="manual"
        className={shared.popShell}
        onMouseEnter={interactive ? showHover : undefined}
        onMouseLeave={interactive ? hideHover : undefined}
      >
        {open && (
          <MenuSurface
            phase="enter"
            className={cls(s.helpTipPop, interactive && s.helpTipInteractive)}
          >
            <div role={interactive ? 'dialog' : 'tooltip'} aria-label={resolvedLabel}>
              {title && <div className={s.helpTipTitle}>{title}</div>}
              <div className={s.helpTipBody}>{children}</div>
            </div>
          </MenuSurface>
        )}
      </div>
    </span>
  )
})
