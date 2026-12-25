import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { MenuSurface, focusWithoutRing } from '@seekbuddy/dsh-ui'
import { IconQuestionOutlineRegular } from '@seekbuddy/dsh-ui/icons'
import { cls } from '../utils'
import s from '../Tavern.module.css'

export type HelpTipProps = {
  /** Help text or rich content (links, short lists). */
  children: ReactNode
  /** Accessible label for the `?` button. */
  label?: string
  /** Optional title displayed at the top of the bubble. */
  title?: string
  /** Keep the bubble interactive so users can click links inside it. */
  interactive?: boolean
  side?: 'top' | 'bottom'
  align?: 'start' | 'center' | 'end'
  className?: string
}

export function HelpTip({
  children,
  label = '查看说明',
  title,
  interactive = false,
  side = 'top',
  align = 'center',
  className,
}: HelpTipProps) {
  const [open, setOpen] = useState(false)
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

  useEffect(() => {
    if (!pinned) return
    const onDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (wrapRef.current?.contains(target) || popRef.current?.contains(target)) return
      closeAll(false)
    }
    document.addEventListener('pointerdown', onDown, true)
    return () => document.removeEventListener('pointerdown', onDown, true)
  }, [pinned])

  useLayoutEffect(() => {
    const pop = popRef.current
    const btn = btnRef.current
    if (!pop || !btn) return
    if (!open) {
      if (pop.matches(':popover-open')) pop.hidePopover()
      return
    }
    if (!pop.matches(':popover-open')) pop.showPopover()

    const place = () => {
      if (!pop.matches(':popover-open')) return
      const rect = btn.getBoundingClientRect()
      const margin = 12
      const gap = 6
      const w = pop.offsetWidth
      const h = pop.offsetHeight
      const desiredLeft =
        align === 'start'
          ? rect.left
          : align === 'end'
            ? rect.right - w
            : rect.left + rect.width / 2 - w / 2
      const left = Math.max(margin, Math.min(desiredLeft, innerWidth - w - margin))
      const fitsAbove = rect.top - gap - h >= margin
      const fitsBelow = rect.bottom + gap + h <= innerHeight - margin
      const placeAbove = side === 'top' ? fitsAbove || !fitsBelow : !fitsBelow && fitsAbove
      const top = placeAbove ? rect.top - gap - h : rect.bottom + gap
      pop.style.left = `${left}px`
      pop.style.top = `${Math.max(margin, Math.min(innerHeight - h - margin, top))}px`
    }

    place()
    window.addEventListener('resize', place)
    window.addEventListener('scroll', place, true)
    return () => {
      window.removeEventListener('resize', place)
      window.removeEventListener('scroll', place, true)
    }
  }, [open, side, align])

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === 'Escape' && open) {
      event.preventDefault()
      event.stopPropagation()
      closeAll(true)
    }
  }

  return (
    <span
      ref={wrapRef}
      className={cls(s.helpTipWrap, className)}
      onMouseEnter={showHover}
      onMouseLeave={hideHover}
      onKeyDown={handleKeyDown}
    >
      <button
        ref={btnRef}
        type="button"
        className={s.helpTipBtn}
        aria-label={label}
        aria-describedby={descId}
        aria-expanded={open}
        data-pinned={pinned || undefined}
        onClick={(event) => {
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
          try {
            if (event.currentTarget.matches(':focus-visible')) setOpen(true)
          } catch {
            // ignore unsupported selector
          }
        }}
        onBlur={(event) => {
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
      <span id={descId} className={s.srOnly}>
        {children}
      </span>
      <div
        ref={popRef}
        popover="manual"
        className={s.popShell}
        onMouseEnter={interactive ? showHover : undefined}
        onMouseLeave={interactive ? hideHover : undefined}
        onKeyDown={handleKeyDown}
      >
        {open && (
          <MenuSurface
            phase="enter"
            className={cls(s.helpTipPop, interactive && s.helpTipInteractive)}
          >
            <div role={interactive ? 'dialog' : 'tooltip'} aria-label={label}>
              {title && <div className={s.helpTipTitle}>{title}</div>}
              <div className={s.helpTipBody}>{children}</div>
            </div>
          </MenuSurface>
        )}
      </div>
    </span>
  )
}
