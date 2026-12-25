import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type MutableRefObject, type Ref } from 'react'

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

export function focusWithoutRing(
  node: HTMLElement | null | undefined,
  options?: FocusOptions,
): void {
  if (!node || typeof node.focus !== 'function') return
  try {
    node.focus({ preventScroll: options?.preventScroll ?? false })
  } catch {
    node.focus()
  }
}

export function isMobileDevice(): boolean {
  if (typeof window === 'undefined') return false
  return Boolean(window.matchMedia?.('(pointer: coarse)').matches)
}

export async function writeClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text)
      return true
    } catch {
      // Fall through to execCommand fallback for non-HTTPS LAN origins
    }
  }
  if (typeof document === 'undefined' || !document.body) return false
  const textarea = document.createElement('textarea')
  textarea.value = text
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'fixed'
  textarea.style.opacity = '0'
  textarea.style.pointerEvents = 'none'
  document.body.appendChild(textarea)
  textarea.select()
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    ok = false
  }
  textarea.remove()
  return ok
}

export function useClipboardCopy(resetMs = 1800) {
  const [copied, setCopied] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const copy = useCallback(
    async (text: string) => {
      const ok = await writeClipboard(text)
      if (!ok) return false
      setCopied(true)
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => {
        setCopied(false)
        timerRef.current = null
      }, resetMs)
      return true
    },
    [resetMs],
  )

  return { copied, copy }
}

export function fileSizeText(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B'
  if (bytes < 1024) return `${Math.round(bytes)} B`
  const units = ['KB', 'MB', 'GB', 'TB']
  let value = bytes / 1024
  let unitIndex = 0
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024
    unitIndex++
  }
  return `${value >= 10 ? Math.round(value) : value.toFixed(1)} ${units[unitIndex]}`
}
