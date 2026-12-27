import { isComposingEvent } from '../utils'

export const ESCAPE_OWNER_ATTR = 'data-escape-owner'

export type OverlayCloseReason = 'escape' | 'outside'

export type OverlayEntry = {
  id: string
  /** Elements that belong to this overlay (trigger + popup surface or dialog panel). */
  getNodes: () => ReadonlyArray<HTMLElement | null | undefined>
  /** Close callback invoked when Escape or an outside pointerdown targets this topmost overlay. */
  onClose: (reason: OverlayCloseReason) => void
  /** Defaults to true. Set false for modal dialogs that manage backdrop clicks directly. */
  closeOnOutside?: boolean
  /** Defaults to true. */
  closeOnEscape?: boolean
}

type SharedOverlayRegistry = {
  stack: OverlayEntry[]
  installed: boolean
  nextId: number
  push: (entry: OverlayEntry) => () => void
  isTop: (id: string) => boolean
  closeTop: (reason: OverlayCloseReason) => boolean
  count: () => number
}

declare global {
  interface Window {
    __dshTavernOverlayStack?: SharedOverlayRegistry
  }
}

function isEscapeOwnedTarget(target: EventTarget | null): boolean {
  if (!target || typeof (target as Element).closest !== 'function') return false
  const el = target as Element
  return el.closest(`[${ESCAPE_OWNER_ATTR}="true"]`) !== null || el.closest('[data-fork-draft]') !== null
}

function isEditingInside(entry: OverlayEntry, doc: Document): boolean {
  const active = doc.activeElement
  if (!active || typeof active.closest !== 'function') return false
  if (!active.closest('[data-fork-draft]') && !active.closest(`[${ESCAPE_OWNER_ATTR}="true"]`)) {
    return false
  }
  return entry.getNodes().some((node) => node != null && node.contains(active))
}

function topLevelAncestor(node: Node, body: HTMLElement): Node | null {
  let current: Node | null = node
  while (current && current.parentNode && current.parentNode !== body) {
    current = current.parentNode
  }
  return current && current.parentNode === body ? current : null
}

function entryOwnsTarget(entry: OverlayEntry, target: Node, doc: Document): boolean {
  const nodes = entry.getNodes().filter((n): n is HTMLElement => Boolean(n))
  if (nodes.some((node) => node.contains(target))) return true
  const body = doc.body
  if (!body || nodes.length === 0) return false
  const mine = topLevelAncestor(nodes[0], body)
  const theirs = topLevelAncestor(target, body)
  if (mine && theirs && mine !== theirs && (mine.compareDocumentPosition(theirs) & 4) !== 0) {
    return true
  }
  return false
}

function createRegistry(): SharedOverlayRegistry {
  const stack: OverlayEntry[] = []

  const ensureInstalled = () => {
    if (registry.installed || typeof document === 'undefined') return
    registry.installed = true

    document.addEventListener(
      'keydown',
      (event: KeyboardEvent) => {
        if (event.key !== 'Escape' || event.defaultPrevented || isComposingEvent(event)) return
        if (isEscapeOwnedTarget(event.target)) return
        const top = stack[stack.length - 1]
        if (!top || top.closeOnEscape === false) return
        event.preventDefault()
        event.stopPropagation()
        top.onClose('escape')
      },
      true,
    )

    document.addEventListener(
      'pointerdown',
      (event: PointerEvent) => {
        const top = stack[stack.length - 1]
        if (!top || top.closeOnOutside === false) return
        const target = event.target as Node | null
        if (!target || (target instanceof Element && !target.isConnected)) return
        if (entryOwnsTarget(top, target, document) || isEditingInside(top, document)) return
        top.onClose('outside')
      },
      true,
    )
  }

  const registry: SharedOverlayRegistry = {
    stack,
    installed: false,
    nextId: 1,
    push(entry: OverlayEntry) {
      ensureInstalled()
      const idx = stack.findIndex((item) => item.id === entry.id)
      if (idx >= 0) stack.splice(idx, 1)
      // A child popover's layout effect can run before its parent's modal effect.
      // Keep an already registered child above the panel that contains its trigger.
      const roots = entry.getNodes()
      const child = stack.findIndex((other) =>
        other.getNodes().some((node) => node && roots.some((root) => root !== node && root?.contains(node))),
      )
      stack.splice(child < 0 ? stack.length : child, 0, entry)
      return () => {
        const currentIdx = stack.findIndex((item) => item.id === entry.id)
        if (currentIdx >= 0) stack.splice(currentIdx, 1)
      }
    },
    isTop(id: string) {
      return stack.length > 0 && stack[stack.length - 1]?.id === id
    },
    closeTop(reason: OverlayCloseReason) {
      const top = stack[stack.length - 1]
      if (!top) return false
      top.onClose(reason)
      return true
    },
    count() {
      return stack.length
    },
  }

  return registry
}

let fallbackRegistry: SharedOverlayRegistry | null = null

export function getOverlayRegistry(): SharedOverlayRegistry {
  if (typeof window !== 'undefined') {
    if (!window.__dshTavernOverlayStack) {
      window.__dshTavernOverlayStack = createRegistry()
    }
    return window.__dshTavernOverlayStack
  }
  if (!fallbackRegistry) fallbackRegistry = createRegistry()
  return fallbackRegistry
}

export function nextOverlayId(prefix = 'dt-overlay'): string {
  const reg = getOverlayRegistry()
  const id = `${prefix}-${reg.nextId++}`
  return id
}

export function pushOverlay(entry: OverlayEntry): () => void {
  return getOverlayRegistry().push(entry)
}

export function isTopOverlay(id: string): boolean {
  return getOverlayRegistry().isTop(id)
}

export function closeTopOverlay(reason: OverlayCloseReason = 'escape'): boolean {
  return getOverlayRegistry().closeTop(reason)
}

export function getOverlayCount(): number {
  return getOverlayRegistry().count()
}
