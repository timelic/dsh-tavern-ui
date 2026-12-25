import type { KeyboardEvent, MutableRefObject, Ref } from 'react'

export function cls(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(' ')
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
