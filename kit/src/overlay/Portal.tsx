import { createContext, useContext, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

const PortalContainerContext = createContext<HTMLElement | null>(null)

export function PortalContainerProvider({
  container,
  children,
}: {
  container: HTMLElement | null
  children: ReactNode
}) {
  return (
    <PortalContainerContext.Provider value={container}>{children}</PortalContainerContext.Provider>
  )
}

export function usePortalContainer(): HTMLElement | null {
  return useContext(PortalContainerContext)
}

export type PortalProps = {
  container?: HTMLElement | null
  children: ReactNode
}

export function Portal({ container, children }: PortalProps) {
  const contextContainer = usePortalContainer()
  if (typeof document === 'undefined') return null
  const target = container ?? contextContainer ?? document.body
  if (!target) return null
  return createPortal(children, target)
}
