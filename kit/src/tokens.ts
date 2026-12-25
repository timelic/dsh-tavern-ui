/**
 * Pure semantic design tokens for @dsh-tavern/ui v0.2.
 * All components strictly reference --dsh-ui-* / --dsh-z-* / --dsh-safe-* / --dsh-motion-*.
 * Load `@dsh-tavern/ui/tokens/standalone.css` for standalone apps, or
 * `@dsh-tavern/ui/tokens/dsh-host.css` inside a DSH host shell.
 */
export const tokens = {
  surface: {
    bg: 'var(--dsh-ui-bg)',
    lowest: 'var(--dsh-ui-surface-lowest)',
    control: 'var(--dsh-ui-surface)',
    raised: 'var(--dsh-ui-surface-raised)',
    sunken: 'var(--dsh-ui-surface-sunken)',
    popover: 'var(--dsh-ui-surface-popover)',
    hover: 'var(--dsh-ui-hover)',
    active: 'var(--dsh-ui-active)',
    selected: 'var(--dsh-ui-selected)',
    scrim: 'var(--dsh-ui-scrim)',
  },
  text: {
    primary: 'var(--dsh-ui-text)',
    secondary: 'var(--dsh-ui-text-secondary)',
    muted: 'var(--dsh-ui-text-muted)',
    inverted: 'var(--dsh-ui-text-inverted)',
  },
  border: {
    default: 'var(--dsh-ui-border)',
    strong: 'var(--dsh-ui-border-strong)',
    hairline: 'var(--dsh-ui-hairline)',
  },
  state: {
    accent: 'var(--dsh-ui-accent)',
    accentHover: 'var(--dsh-ui-accent-hover)',
    onAccent: 'var(--dsh-ui-on-accent)',
    accentSoft: 'var(--dsh-ui-accent-soft)',
    accentBorder: 'var(--dsh-ui-accent-border)',
    focusRing: 'var(--dsh-ui-focus-ring)',
    success: 'var(--dsh-ui-success)',
    successSoft: 'var(--dsh-ui-success-soft)',
    warning: 'var(--dsh-ui-warn)',
    warningSoft: 'var(--dsh-ui-warn-soft)',
    error: 'var(--dsh-ui-error)',
    errorSoft: 'var(--dsh-ui-error-soft)',
  },
  font: {
    sans: 'var(--dsh-ui-font-sans)',
    mono: 'var(--dsh-ui-font-mono)',
    xxs: 'var(--dsh-ui-fs-xxs)',
    xs: 'var(--dsh-ui-fs-xs)',
    sm: 'var(--dsh-ui-fs-sm)',
    md: 'var(--dsh-ui-fs-md)',
    lg: 'var(--dsh-ui-fs-lg)',
    xl: 'var(--dsh-ui-fs-xl)',
    xxl: 'var(--dsh-ui-fs-2xl)',
  },
  radius: {
    xs: 'var(--dsh-ui-radius-xs)',
    sm: 'var(--dsh-ui-radius-sm)',
    md: 'var(--dsh-ui-radius-md)',
    lg: 'var(--dsh-ui-radius-lg)',
    xl: 'var(--dsh-ui-radius-xl)',
    pill: 'var(--dsh-ui-radius-pill)',
  },
  space: {
    1: 'var(--dsh-ui-space-1)',
    2: 'var(--dsh-ui-space-2)',
    3: 'var(--dsh-ui-space-3)',
    4: 'var(--dsh-ui-space-4)',
    5: 'var(--dsh-ui-space-5)',
    6: 'var(--dsh-ui-space-6)',
    8: 'var(--dsh-ui-space-8)',
  },
  control: {
    heightSm: 'var(--dsh-ui-control-height-sm)',
    heightMd: 'var(--dsh-ui-control-height-md)',
    heightLg: 'var(--dsh-ui-control-height-lg)',
    touchMin: 'var(--dsh-ui-touch-target-min)',
    disabledOpacity: 'var(--dsh-ui-disabled-opacity)',
  },
  shadow: {
    sm: 'var(--dsh-ui-shadow-sm)',
    md: 'var(--dsh-ui-shadow-md)',
    lg: 'var(--dsh-ui-shadow-lg)',
  },
  motion: {
    instant: 'var(--dsh-motion-dur-instant)',
    fast: 'var(--dsh-motion-dur-fast)',
    normal: 'var(--dsh-motion-dur-normal)',
    slow: 'var(--dsh-motion-dur-slow)',
    easeOut: 'var(--dsh-motion-ease-out)',
    easeInOut: 'var(--dsh-motion-ease-inout)',
  },
  z: {
    base: 'var(--dsh-z-base)',
    sticky: 'var(--dsh-z-sticky)',
    drawer: 'var(--dsh-z-drawer)',
    dropdown: 'var(--dsh-z-dropdown)',
    backdrop: 'var(--dsh-z-backdrop)',
    modal: 'var(--dsh-z-modal)',
    toast: 'var(--dsh-z-toast)',
    popoverTop: 'var(--dsh-z-popover-top)',
  },
  safe: {
    top: 'var(--dsh-safe-top)',
    right: 'var(--dsh-safe-right)',
    bottom: 'var(--dsh-safe-bottom)',
    left: 'var(--dsh-safe-left)',
  },
} as const

export type DesignTokens = typeof tokens
