import { useEffect, useRef, type RefObject } from 'react'

export type UseDismissOptions = {
  open: boolean
  refs: ReadonlyArray<RefObject<HTMLElement | null>>
  onDismiss: () => void
}

/**
 * Shared outside-pointerdown dismiss hook (capture phase) for `popover="manual"` surfaces
 * such as ChipInput, ContextMenu, and HelpTip.
 */
export function useDismiss({ open, refs, onDismiss }: UseDismissOptions) {
  const refsRef = useRef(refs)
  refsRef.current = refs
  const onDismissRef = useRef(onDismiss)
  onDismissRef.current = onDismiss

  useEffect(() => {
    if (!open) return
    const firstNode = refsRef.current.find((r) => r.current)?.current
    const doc = firstNode?.ownerDocument ?? document
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (refsRef.current.some((ref) => ref.current?.contains(target))) return
      onDismissRef.current()
    }
    doc.addEventListener('pointerdown', onPointerDown, true)
    return () => doc.removeEventListener('pointerdown', onPointerDown, true)
  }, [open])
}
