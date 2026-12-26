import { useEffect, type RefObject } from 'react'
import { focusWithoutRing } from '../utils'

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled]):not([tabindex="-1"])',
  'input:not([disabled]):not([type="hidden"]):not([tabindex="-1"])',
  'select:not([disabled]):not([tabindex="-1"])',
  'textarea:not([disabled]):not([tabindex="-1"])',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

export function getFocusableElements(container: HTMLElement): HTMLElement[] {
  const nodes = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR))
  return nodes.filter((el) => {
    if (el.offsetParent === null && getComputedStyle(el).position !== 'fixed') return false
    return !el.hasAttribute('inert') && el.getAttribute('aria-hidden') !== 'true'
  })
}

export function useFocusTrap(
  active: boolean,
  containerRef: RefObject<HTMLElement | null>,
  options: { autoFocus?: boolean; returnFocus?: boolean } = {},
) {
  const { autoFocus = true, returnFocus = true } = options

  useEffect(() => {
    if (!active) return
    const container = containerRef.current
    if (!container) return

    const doc = container.ownerDocument
    const previous = doc.activeElement instanceof HTMLElement ? doc.activeElement : null

    if (autoFocus) {
      const explicit = container.querySelector<HTMLElement>(
        '[data-modal-autofocus], [data-autofocus], [autofocus]',
      )
      const list = getFocusableElements(container)
      const target = explicit ?? list[0] ?? container
      if (!container.contains(doc.activeElement)) {
        focusWithoutRing(target, { preventScroll: true })
      }
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return
      const list = getFocusableElements(container)
      if (list.length === 0) {
        event.preventDefault()
        focusWithoutRing(container, { preventScroll: true })
        return
      }
      const first = list[0]
      const last = list[list.length - 1]
      const current = doc.activeElement
      if (event.shiftKey) {
        if (current === first || !container.contains(current)) {
          event.preventDefault()
          last.focus()
        }
      } else if (current === last || !container.contains(current)) {
        event.preventDefault()
        first.focus()
      }
    }

    container.addEventListener('keydown', onKeyDown)
    return () => {
      container.removeEventListener('keydown', onKeyDown)
      if (returnFocus && previous && previous.isConnected) {
        focusWithoutRing(previous, { preventScroll: true })
      }
    }
  }, [active, containerRef, autoFocus, returnFocus])
}
