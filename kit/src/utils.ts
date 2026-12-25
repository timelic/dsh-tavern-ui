import type { KeyboardEvent, MutableRefObject, Ref } from 'react'

export function cls(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ')
}

export function isComposingEvent(event: {
  nativeEvent?: { isComposing?: boolean; keyCode?: number }
  isComposing?: boolean
  keyCode?: number
}): boolean {
  return Boolean(
    event.nativeEvent?.isComposing ||
      event.isComposing ||
      event.keyCode === 229 ||
      event.nativeEvent?.keyCode === 229,
  )
}

export function mergeIds(...parts: (string | false | null | undefined)[]): string | undefined {
  const seen = new Set<string>()
  for (const part of parts) {
    if (!part) continue
    for (const token of part.trim().split(/\s+/)) {
      if (token) seen.add(token)
    }
  }
  return seen.size > 0 ? Array.from(seen).join(' ') : undefined
}

export function openWithArrow(
  event: KeyboardEvent<HTMLElement>,
  open: boolean,
  setOpen: (open: boolean) => void,
) {
  if (!open && event.key === 'ArrowDown') {
    event.preventDefault()
    setOpen(true)
  }
}

export function mergeRefs<T>(...refs: (Ref<T> | undefined)[]) {
  return (node: T | null) => {
    for (const ref of refs) {
      if (!ref) continue
      if (typeof ref === 'function') ref(node)
      else (ref as MutableRefObject<T | null>).current = node
    }
  }
}
