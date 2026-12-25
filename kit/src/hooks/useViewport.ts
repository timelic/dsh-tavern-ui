import { useEffect, useState } from 'react'

/**
 * Canonical DSH Tavern three-tier breakpoints (aligned with docs/specs/ui-architecture.md §3.4).
 * Width decides layout tier; pointer modality decides touch target ergonomics.
 */
export const BREAKPOINTS = {
  phoneMax: 767,
  tabletMax: 1023,
  desktopMin: 1024,
} as const

export type ViewportTier = 'phone' | 'tablet' | 'desktop'

export type ViewportState = {
  tier: ViewportTier
  width: number
  isPhone: boolean
  isTablet: boolean
  isDesktop: boolean
  isCoarse: boolean
}

export function getViewportState(): ViewportState {
  if (typeof window === 'undefined') {
    return {
      tier: 'desktop',
      width: 1280,
      isPhone: false,
      isTablet: false,
      isDesktop: true,
      isCoarse: false,
    }
  }
  const width = window.innerWidth
  const tier: ViewportTier =
    width <= BREAKPOINTS.phoneMax
      ? 'phone'
      : width <= BREAKPOINTS.tabletMax
        ? 'tablet'
        : 'desktop'
  const isCoarse = Boolean(window.matchMedia?.('(pointer: coarse)').matches)
  return {
    tier,
    width,
    isPhone: tier === 'phone',
    isTablet: tier === 'tablet',
    isDesktop: tier === 'desktop',
    isCoarse,
  }
}

export function useViewport(): ViewportState {
  const [state, setState] = useState<ViewportState>(getViewportState)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const update = () => {
      const next = getViewportState()
      setState((prev) =>
        prev.tier === next.tier && prev.isCoarse === next.isCoarse && prev.width === next.width
          ? prev
          : next,
      )
    }
    const coarseMq = window.matchMedia?.('(pointer: coarse)')
    window.addEventListener('resize', update)
    coarseMq?.addEventListener?.('change', update)
    update()
    return () => {
      window.removeEventListener('resize', update)
      coarseMq?.removeEventListener?.('change', update)
    }
  }, [])

  return state
}
