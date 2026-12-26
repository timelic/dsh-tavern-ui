import { forwardRef, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import { cls } from '../utils'
import s from './Layout.module.css'

export const spacing = [0, 4, 8, 12, 16, 20, 24, 32] as const
export type Space = (typeof spacing)[number]

export type LayoutProps = ComponentProps<'div'> & {
  gap?: Space
  padding?: Space
  align?: CSSProperties['alignItems']
  justify?: CSSProperties['justifyContent'] | 'between'
  grow?: boolean
  dropTarget?: boolean
  wrap?: boolean
}

function makeLayout(base: string, displayName: string) {
  const Component = forwardRef<HTMLDivElement, LayoutProps>(function Layout(
    { gap, padding, align, justify, wrap, grow, dropTarget, style, className, ...props },
    ref,
  ) {
    const resolvedJustify = justify === 'between' ? 'space-between' : justify
    return (
      <div
        ref={ref}
        {...props}
        className={cls(base, grow && s.grow, dropTarget && s.dropTarget, className)}
        style={{
          gap,
          padding,
          alignItems: align,
          justifyContent: resolvedJustify,
          ...(wrap !== undefined ? { flexWrap: wrap ? 'wrap' : 'nowrap' } : null),
          ...(resolvedJustify === 'space-between' ? { width: '100%' } : null),
          ...style,
        }}
      />
    )
  })
  Component.displayName = displayName
  return Component
}

export const Stack = makeLayout(s.stack, 'Stack')
export const ScrollStack = makeLayout(cls(s.stack, s.scroll), 'ScrollStack')
export const Inline = makeLayout(s.inline, 'Inline')

/**
 * Standard sidebar / workbench page shell.
 * Enforces identical outer margins (16px top/sides, 20px bottom), clean canvas background,
 * vertical scroll, and 12px vertical rhythm across every panel.
 */
export const PanelPage = forwardRef<HTMLDivElement, LayoutProps>(function PanelPage(
  { gap, padding, align, justify, wrap, grow, dropTarget, style, className, ...props },
  ref,
) {
  const resolvedJustify = justify === 'between' ? 'space-between' : justify
  return (
    <div
      ref={ref}
      {...props}
      className={cls('dt-page', s.panelPage, grow && s.grow, dropTarget && s.dropTarget, className)}
      style={{
        ...(gap !== undefined ? { gap } : null),
        ...(padding !== undefined ? { padding } : null),
        ...(align !== undefined ? { alignItems: align } : null),
        ...(resolvedJustify !== undefined ? { justifyContent: resolvedJustify } : null),
        ...(wrap !== undefined ? { flexWrap: wrap ? 'wrap' : 'nowrap' } : null),
        ...style,
      }}
    />
  )
})
PanelPage.displayName = 'PanelPage'

export const Grid = forwardRef<HTMLDivElement, LayoutProps & { min?: number }>(function Grid(
  { min = 160, gap, padding, align, justify, style, className, ...props },
  ref,
) {
  return (
    <div
      ref={ref}
      {...props}
      className={cls(s.grid, className)}
      style={{
        gap,
        padding,
        alignItems: align,
        justifyContent: justify,
        gridTemplateColumns: `repeat(auto-fit,minmax(min(100%,${min}px),1fr))`,
        ...style,
      }}
    />
  )
})
Grid.displayName = 'Grid'

export function Divider({ label, className }: { label?: ReactNode; className?: string }) {
  if (!label) return <hr className={cls(s.divider, className)} />
  return (
    <div className={cls(s.dividerLabeled, className)} role="separator">
      <span>{label}</span>
    </div>
  )
}

/** Sticky selection actions keep their place in the page's own scroll area. */
export function ActionDock({ label, notice, children }: { label: string; notice?: ReactNode; children: ReactNode }) {
  return <div className={s.dock}>
    {notice && <div role="status" className={s.dockNotice}>{notice}</div>}
    <div role="toolbar" aria-label={label} className={s.dockActions}>{children}</div>
  </div>
}
