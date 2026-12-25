import assert from 'node:assert/strict'
import * as React from 'react'
import * as ReactDOM from 'react-dom'
import * as ReactJSXRuntime from 'react/jsx-runtime'
import { css, layeredCss, wrapLayer, createHostUI } from '../kit/dist/host.mjs'

assert.equal(typeof css, 'string')
assert(css.length > 1000, 'host CSS should be non-empty')
assert(css.includes('--dsw-alias-'), 'host CSS should reference upstream --dsw-alias-* tokens')
assert(!css.includes('--dsw-static-'), 'host CSS must not reference static palette tokens')
assert(!css.includes('!important'), 'host CSS must not contain !important')
assert(layeredCss.startsWith('@layer dsh.primitives {'), 'layeredCss should wrap styles in @layer dsh.primitives')
assert(wrapLayer('custom.layer').startsWith('@layer custom.layer {'), 'wrapLayer should accept custom layer name')

const requested = new Set()
const dshPrimitivesProxy = new Proxy(
  {
    Button: () => null,
    Input: () => null,
    Menu: () => null,
    MenuSurface: () => null,
    Tooltip: () => null,
    Toast: () => null,
    StateDot: () => null,
    Pill: () => null,
    focusWithoutRing: () => {},
    isMobileDevice: () => false,
    writeClipboard: async () => true,
  },
  {
    get(target, prop) {
      if (prop in target) return target[prop]
      if (typeof prop === 'string' && /^[A-Z]/.test(prop)) return () => null
      if (typeof prop === 'string') return () => undefined
      return undefined
    },
  },
)

const hostModules = {
  react: React,
  'react-dom': ReactDOM,
  'react/jsx-runtime': ReactJSXRuntime,
  '@deepseek-ai/dsh-client-ui-primitives': dshPrimitivesProxy,
}

const ui = createHostUI((id) => {
  requested.add(id)
  assert(!id.startsWith('@seekbuddy/'), `host.mjs must remap ${id} to DSH host primitives`)
  assert(id in hostModules, `Unexpected host require: ${id}`)
  return hostModules[id]
})

assert(requested.has('@deepseek-ai/dsh-client-ui-primitives'), 'host.mjs should request DSH host primitives')
assert(requested.has('react'), 'host.mjs should share host react')

const expectedExports = [
  'Button',
  'IconButton',
  'Icon',
  'iconNames',
  'Input',
  'SearchInput',
  'Textarea',
  'Select',
  'Dropdown',
  'Popover',
  'Stack',
  'Inline',
  'Grid',
  'Divider',
  'Section',
  'SettingRow',
  'PanelHeader',
  'ListItem',
  'Alert',
  'FailureNotice',
  'useRetryNotice',
  'ErrorBoundary',
  'Text',
  'Slider',
  'NumberInput',
  'ChipInput',
  'Combobox',
  'ColorPicker',
  'DEFAULT_COLOR_SWATCHES',
  'InlineAdd',
  'ContextMenu',
  'useContextMenu',
  'HelpTip',
  'ConfirmDialog',
  'PromptDialog',
  'Skeleton',
  'PanelSkeleton',
  'Progress',
  'Meter',
  'useListReorder',
  'reorderItems',
  'Field',
  'useField',
  'Avatar',
  'useControllableState',
  'computeFloatingPosition',
  'useFloating',
  'BREAKPOINTS',
  'getViewportState',
  'useViewport',
  'tokens',
  'DSH_FONT_SIZE_SPECS',
  'Card',
  'Spinner',
  'EmptyState',
  'Tabs',
  'StatusBadge',
  'Mark',
  'Pagination',
  'pageItems',
  'Timeline',
  'Upload',
  'QrCode',
  'Calendar',
  'DatePicker',
  'DateRangePicker',
  'TimePicker',
  'DateField',
  'DateRangeField',
  'TimeField',
  'MessageProvider',
  'useMessage',
  'Dialog',
  'Badge',
  'Menu',
  'MenuSurface',
  'Switch',
  'Checkbox',
  'Tooltip',
  'HoverCard',
  'DisclosureRow',
  'RiskConfirmation',
  'InlineEditor',
  'QuotePreview',
  'ImageLightbox',
  'DraggableImage',
  'ZoomControls',
  'DropZone',
  'AnimatedRows',
  'MarqueeText',
  'TextShimmer',
  'ConnectionIndicator',
  'UserMessageBubble',
  'ReferenceChip',
  'UserTextRun',
  'focusWithoutRing',
  'isMobileDevice',
  'useClipboardCopy',
  'writeClipboard',
]

for (const name of expectedExports) {
  assert(ui[name] !== undefined, `Missing host export: ${name}`)
}

assert.equal(ui.tokens.color.bg.settingsCard, 'var(--dsw-alias-settings-card-fill)')
assert.equal(ui.DSH_FONT_SIZE_SPECS.text.default, 14)

console.log(`host contract passed (${expectedExports.length} exports verified, ${Math.round(css.length / 1024)}KB css)`)
