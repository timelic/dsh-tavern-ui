/**
 * Typed references to upstream DeepSeek Harness (`ui-theme` `--dsw-*` / `--dsh-*`)
 * design tokens, plus a minimal `tokens.semantic` bridge that prefers Tavern host
 * `--dsh-ui-*` / `--dsh-z-*` / `--dsh-safe-*` / `--dsh-motion-*` tokens with
 * original `--dsw-*` fallbacks.
 *
 * Values come directly from `@dsh-tavern/ui/tokens.css` (mirrored from DSH via
 * `@seekbuddy/dsh-ui/tokens.css`) in standalone apps, or from the DSH / Tavern host
 * shell in plugin mode without introducing any global CSS overrides.
 */
export const tokens = {
  /**
   * Minimal semantic CSS variable bridge aligned with Tavern's host token contract
   * (`tavern.css` `--dsh-ui-*`, `--dsh-z-*`, `--dsh-safe-*`, `--dsh-motion-*`).
   * When host variables are unset, every entry falls back to its original `--dsw-*`
   * / standard CSS default so standalone rendering remains unchanged.
   */
  semantic: {
    surface: {
      bg: 'var(--dsh-ui-bg, var(--dsw-alias-bg-base))',
      control: 'var(--dsh-ui-surface, var(--dsw-alias-bg-layer-1))',
      raised: 'var(--dsh-ui-surface-raised, var(--dsw-specific-input-major, var(--dsw-alias-bg-layer-1)))',
      sunken: 'var(--dsh-ui-surface-sunken, var(--dsw-alias-bg-module-platform))',
      settingsCard: 'var(--dsh-ui-surface, var(--dsw-alias-settings-card-fill))',
      hover: 'var(--dsh-ui-hover, var(--dsw-alias-interactive-bg-hover))',
    },
    text: {
      primary: 'var(--dsh-ui-text, var(--dsw-alias-label-primary))',
      secondary: 'var(--dsh-ui-text-secondary, var(--dsw-alias-label-secondary))',
      muted: 'var(--dsh-ui-text-muted, var(--dsw-alias-label-tertiary))',
    },
    border: {
      default: 'var(--dsh-ui-border, var(--dsw-alias-border-l2))',
      hover: 'var(--dsh-ui-border-strong, var(--dsw-alias-border-l3))',
      strong: 'var(--dsh-ui-border-strong, var(--dsw-alias-border-l4))',
      settingsCard: 'var(--dsh-ui-border-strong, var(--dsw-alias-settings-card-stroke))',
    },
    state: {
      accent: 'var(--dsh-ui-accent, var(--dsw-alias-state-business-primary))',
      focusRing: 'var(--dsh-ui-accent, var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)))',
      success: 'var(--dsh-ui-success, var(--dsw-alias-state-success-primary))',
      warning: 'var(--dsh-ui-warn, var(--dsw-alias-state-warn-label))',
      error: 'var(--dsh-ui-error, var(--dsw-alias-state-error-primary))',
      errorSoft: 'var(--dsh-ui-error-soft, var(--dsw-alias-interactive-bg-hover-danger))',
    },
    control: {
      heightMd: 'var(--dsh-ui-control-height-md, 32px)',
      heightSm: 'var(--dsh-ui-control-height-sm, 28px)',
      touchMin: 'var(--dsh-ui-touch-target-min, 44px)',
    },
    z: {
      base: 'var(--dsh-z-base, 0)',
      sticky: 'var(--dsh-z-sticky, 100)',
      dropdown: 'var(--dsh-z-dropdown, 1000)',
      modal: 'var(--dsh-z-modal, 2000)',
      toast: 'var(--dsh-z-toast, 2200)',
      confirmTop: 'var(--dsh-z-confirm-top, 10002)',
      popoverTop: 'var(--dsh-z-popover-top, 10010)',
    },
    safe: {
      top: 'var(--dsh-safe-top, env(safe-area-inset-top, 0px))',
      right: 'var(--dsh-safe-right, env(safe-area-inset-right, 0px))',
      bottom: 'var(--dsh-safe-bottom, env(safe-area-inset-bottom, 0px))',
      left: 'var(--dsh-safe-left, env(safe-area-inset-left, 0px))',
    },
    motion: {
      instant: 'var(--dsh-motion-dur-instant, var(--ds-transition-duration-fast, 0.1s))',
      fast: 'var(--dsh-motion-dur-fast, var(--ds-transition-duration-fast, 0.1s))',
      normal: 'var(--dsh-motion-dur-normal, var(--ds-transition-duration, 0.2s))',
      slow: 'var(--dsh-motion-dur-slow, var(--ds-transition-duration-slow, 0.3s))',
      easeOut: 'var(--dsh-motion-ease-out, var(--ds-ease-in-out, ease))',
      easeInOut: 'var(--dsh-motion-ease-inout, var(--ds-ease-in-out, ease))',
    },
  },
  color: {
    bg: {
      base: 'var(--dsw-alias-bg-base)',
      layer1: 'var(--dsw-alias-bg-layer-1)',
      layer2: 'var(--dsw-alias-bg-layer-2)',
      layer3: 'var(--dsw-alias-bg-layer-3)',
      platform: 'var(--dsw-alias-bg-module-platform)',
      settingsCard: 'var(--dsw-alias-settings-card-fill)',
      sidebar: 'var(--dsw-specific-sidebar-fill)',
      menu: 'var(--dsw-specific-menu)',
      menuSurface: 'var(--dsw-menu-surface-fill)',
      overlay: 'var(--dsw-alias-bg-overlay)',
      mask: 'var(--dsw-alias-bg-mask-1)',
      inlineCode: 'var(--dsw-alias-markdown-inline-code)',
    },
    label: {
      primary: 'var(--dsw-alias-label-primary)',
      secondary: 'var(--dsw-alias-label-secondary)',
      tertiary: 'var(--dsw-alias-label-tertiary)',
      caption: 'var(--dsw-alias-label-caption)',
      dimmed: 'var(--dsw-alias-label-dimmed)',
      inverted: 'var(--dsw-alias-label-primary-foreground)',
      error: 'var(--dsw-alias-label-error)',
      menuIcon: 'var(--dsw-alias-menu-icon)',
      link: 'var(--dsw-alias-link)',
    },
    border: {
      l1: 'var(--dsw-alias-border-l1)',
      l2: 'var(--dsw-alias-border-l2)',
      l3: 'var(--dsw-alias-border-l3)',
      l4: 'var(--dsw-alias-border-l4)',
      settingsCard: 'var(--dsw-alias-settings-card-stroke)',
      selected: 'var(--dsw-alias-border-selected)',
      appearanceSelected: 'var(--dsw-alias-appearance-selected-border)',
    },
    interactive: {
      hover: 'var(--dsw-alias-interactive-bg-hover)',
      active: 'var(--dsw-alias-interactive-bg-active)',
      hoverDanger: 'var(--dsw-alias-interactive-bg-hover-danger)',
      navActive: 'var(--dsw-specific-sidebar-nav-item-active)',
      appearanceSelectedFill: 'var(--dsw-alias-appearance-selected-fill)',
      switchThumb: 'var(--dsw-alias-switch-thumb)',
    },
    button: {
      primaryFill: 'var(--dsw-alias-button-primary-fill)',
      primaryHover: 'var(--dsw-alias-button-primary-hover)',
      primaryText: 'var(--dsw-alias-label-primary-foreground)',
    },
    state: {
      accent: 'var(--dsw-alias-state-business-primary)',
      accentSoft: 'var(--dsw-alias-state-business-tertiary)',
      success: 'var(--dsw-alias-state-success-primary)',
      successSoft: 'var(--dsw-alias-state-success-tertiary)',
      warning: 'var(--dsw-alias-state-warn-primary)',
      warningLabel: 'var(--dsw-alias-state-warn-label)',
      warningSoft: 'var(--dsw-alias-state-warn-tertiary)',
      error: 'var(--dsw-alias-state-error-primary)',
      done: 'var(--dsw-alias-state-done-primary)',
      idle: 'var(--dsw-alias-state-idle-primary)',
    },
  },
  font: {
    family: 'var(--dsw-font-family)',
    familyBrand: 'var(--dsw-font-family-brand)',
    familyCode: 'var(--ds-font-family-code)',
    contentSize: 'var(--dsh-content-font-size, 14px)',
    codeSize: 'var(--dsh-code-font-size, 11px)',
    xl: 'var(--dsw-font-xl-24)',
    l: 'var(--dsw-font-l-20)',
    m: 'var(--dsw-font-m-18)',
    base: 'var(--dsw-font-base-16)',
    baseStrong: 'var(--dsw-font-base-strong-16)',
    s: 'var(--dsw-font-s-14)',
    sStrong: 'var(--dsw-font-s-strong-14)',
    xs: 'var(--dsw-font-xs-13)',
    xsStrong: 'var(--dsw-font-xs-strong-13)',
    xxs: 'var(--dsw-font-xxs-12)',
    xxsStrong: 'var(--dsw-font-xxs-strong-12)',
    xxxs: 'var(--dsw-font-xxxs-11)',
    xxxsStrong: 'var(--dsw-font-xxxs-strong-11)',
    markdown: {
      h1: 'var(--dsw-font-markdown-h1)',
      h2: 'var(--dsw-font-markdown-h2)',
      h3: 'var(--dsw-font-markdown-h3)',
      h4: 'var(--dsw-font-markdown-h4)',
      base: 'var(--dsw-font-markdown-base)',
      baseStrong: 'var(--dsw-font-markdown-base-strong)',
      table: 'var(--dsw-font-markdown-table)',
      tableHead: 'var(--dsw-font-markdown-table-head)',
      small: 'var(--dsw-font-markdown-small)',
      code: 'var(--dsw-font-markdown-code)',
      codeBlock: 'var(--dsw-font-markdown-code-block)',
    },
  },
  radius: {
    xs: 'var(--dsw-radius-xs)',
    sm: 'var(--dsw-radius-sm)',
    md: 'var(--dsw-radius-md)',
    lg: 'var(--dsw-radius-lg)',
    xl: 'var(--dsw-radius-xl)',
    panel: 'var(--dsw-radius-panel)',
    pill: '999px',
    cornerShape: 'var(--dsw-corner-shape)',
  },
  elevation: {
    strokeColor: 'var(--dsw-elevation-stroke-color)',
    stroke: 'var(--dsw-elevation-stroke)',
    panel: 'var(--dsw-elevation-panel)',
    prominent: 'var(--dsw-elevation-prominent)',
    soft: 'var(--dsw-elevation-soft)',
    shadowLv1: 'var(--dsw-shadow-lv1)',
    shadowLv2: 'var(--dsw-shadow-lv2)',
    shadowLv3: 'var(--dsw-shadow-lv3)',
    backdropMenu: 'var(--dsw-menu-backdrop-filter)',
  },
  motion: {
    fast: 'var(--ds-transition-duration-fast)',
    normal: 'var(--ds-transition-duration)',
    slow: 'var(--ds-transition-duration-slow)',
    ease: 'var(--ds-ease-in-out)',
  },
  hairline: 'var(--dsh-hairline-width, 0.5px)',
} as const

/** Mirrors upstream DSH `ui-theme` `FONT_SIZE_SPECS` bounds. */
export const DSH_FONT_SIZE_SPECS = {
  text: { variable: '--dsh-content-font-size', min: 10, max: 22, default: 14 },
  code: { variable: '--dsh-code-font-size', min: 10, max: 16, default: 11 },
  terminal: { variable: '--dsh-terminal-font-size', min: 10, max: 20, default: 13 },
} as const

export type DesignTokens = typeof tokens
