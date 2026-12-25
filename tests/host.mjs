import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import * as React from 'react'
import * as ReactDOM from 'react-dom'
import { renderToStaticMarkup } from 'react-dom/server'
import * as ReactJSXRuntime from 'react/jsx-runtime'
import { css, layeredCss, wrapLayer, createHostUI } from '../kit/dist/host.mjs'
import {
  DSH_BASELINE_VERSION,
  DSH_PACKAGE_NAME,
  createStrictDshPrimitives,
  extractStaticHostPrimitiveRefs,
  loadDshPrimitivesManifest,
} from './fixtures/host/strict-dsh-host.mjs'

// 1. Host CSS contract
assert(typeof css === 'string' && css.length > 1000, 'host CSS should be non-empty')
assert(css.includes('--dsw-alias-') && !css.includes('--dsw-static-') && !css.includes('!important'))
assert(layeredCss.startsWith('@layer dsh.primitives {') && layeredCss.trimEnd().endsWith('}'))
assert(wrapLayer('custom.layer').startsWith('@layer custom.layer {'))

// 2. Offline DSH 0.3.0-rc.4 manifest & static host ref checks
const manifest = loadDshPrimitivesManifest()
assert.equal(manifest.package, DSH_PACKAGE_NAME)
assert.equal(manifest.version, DSH_BASELINE_VERSION)
assert.equal(manifest.exports.length, manifest.exportCount)
assert(manifest.exportCount > 300)
for (const peer of ['react', 'react-dom', 'react/jsx-runtime']) assert(manifest.peerRequires.includes(peer))

const staticRefs = extractStaticHostPrimitiveRefs(readFileSync(resolve('kit/dist/host.mjs'), 'utf8'))
assert(staticRefs.length >= 70, `expected >= 70 static DSH refs, got ${staticRefs.length}`)
const manifestSet = new Set(manifest.exports)
const missingRefs = staticRefs.filter((name) => !manifestSet.has(name))
assert.deepEqual(missingRefs, [], `host.mjs refs absent from ${DSH_PACKAGE_NAME}@${DSH_BASELINE_VERSION}: ${missingRefs.join(', ')}`)

const strictPrimitives = createStrictDshPrimitives()
assert.equal(Object.getPrototypeOf(strictPrimitives), null)
assert.equal(strictPrimitives.__NonExistentExport__, undefined)
assert.equal('__NonExistentExport__' in strictPrimitives, false)

const requested = new Set()
const hostModules = {
  react: React,
  'react-dom': ReactDOM,
  'react/jsx-runtime': ReactJSXRuntime,
  [DSH_PACKAGE_NAME]: strictPrimitives,
}
const ui = createHostUI((id) => {
  requested.add(id)
  assert(!id.startsWith('@seekbuddy/'), `host.mjs must remap ${id} to DSH host primitives`)
  assert(id in hostModules, `Unexpected host require: ${id}`)
  return hostModules[id]
})
assert.deepEqual([...requested].sort(), [DSH_PACKAGE_NAME, 'react', 'react-dom', 'react/jsx-runtime'])

const expectedExports = (
  'Button IconButton Icon iconNames Input SearchInput Textarea Select Dropdown Popover Stack Inline Grid Divider ' +
  'Section SettingRow PanelHeader ListItem Alert FailureNotice useRetryNotice ErrorBoundary Text Slider NumberInput ' +
  'ChipInput Combobox ColorPicker DEFAULT_COLOR_SWATCHES InlineAdd ContextMenu useContextMenu HelpTip ConfirmDialog ' +
  'PromptDialog Skeleton PanelSkeleton Progress Meter useListReorder reorderItems Field useField Avatar ' +
  'useControllableState computeFloatingPosition useFloating BREAKPOINTS getViewportState useViewport tokens ' +
  'DSH_FONT_SIZE_SPECS Card Spinner EmptyState Tabs StatusBadge Mark Pagination pageItems Timeline Upload QrCode ' +
  'Calendar DatePicker DateRangePicker TimePicker DateField DateRangeField TimeField MessageProvider useMessage ' +
  'Dialog Badge Menu MenuSurface Switch Checkbox Tooltip HoverCard DisclosureRow RiskConfirmation InlineEditor ' +
  'QuotePreview ImageLightbox DraggableImage ZoomControls DOCUMENT_ZOOM DropZone AnimatedRows MarqueeText ' +
  'useHoverMarquee TextShimmer ConnectionIndicator UserMessageBubble ReferenceChip UserTextRun focusWithoutRing ' +
  'isMobileDevice useClipboardCopy writeClipboard'
).split(' ')
for (const name of expectedExports) assert(ui[name] !== undefined, `Missing host export: ${name}`)
const allExportNames = Object.keys(ui).sort()
for (const name of allExportNames) assert(ui[name] !== undefined, `Undefined host export: ${name}`)
assert.equal(ui.tokens.color.bg.settingsCard, 'var(--dsw-alias-settings-card-fill)')
assert.equal(ui.DSH_FONT_SIZE_SPECS.text.default, 14)
assert.equal(ui.DOCUMENT_ZOOM.step, 0.25)

for (const iconName of ui.iconNames) {
  assert(renderToStaticMarkup(React.createElement(ui.Icon, { name: iconName })).includes('<svg'), `Icon "${iconName}"`)
}

// 3. Strict missing-export & missing-module negative checks
const withHost = (overrides) => createHostUI((id) => (id in overrides ? overrides[id] : hostModules[id]))
const uiMissingInit = withHost({
  [DSH_PACKAGE_NAME]: createStrictDshPrimitives({ omit: ['DropZone', 'InlineEditor', 'IconDragDotsFillRegular'] }),
})
assert.equal(uiMissingInit.DropZone, undefined)
assert.equal(uiMissingInit.InlineEditor, undefined)
assert.throws(() => renderToStaticMarkup(React.createElement(uiMissingInit.Icon, { name: 'drag' })), /Element type is invalid/i)

const uiMissingBtn = withHost({ [DSH_PACKAGE_NAME]: createStrictDshPrimitives({ omit: ['Button'] }) })
assert.throws(() => renderToStaticMarkup(React.createElement(uiMissingBtn.Button, null, '保存')), /Element type is invalid/i)

assert.throws(
  () => createHostUI((id) => { if (id === 'react/jsx-runtime') throw new Error('Module not found: react/jsx-runtime'); return hostModules[id] }),
  /Module not found: react\/jsx-runtime/,
)

const uiNoDom = withHost({ 'react-dom': null })
assert(
  renderToStaticMarkup(
    React.createElement(
      uiNoDom.SettingRow,
      { title: '上下文压缩', description: '仅影响当前会话' },
      React.createElement(uiNoDom.NumberInput, { label: '压缩阈值', defaultValue: 2 }),
    ),
  ).includes('上下文压缩'),
)

console.log(
  `host contract passed (DSH ${DSH_BASELINE_VERSION} manifest: ${manifest.exportCount} exports, ${staticRefs.length} host refs, ${allExportNames.length} runtime exports, ${ui.iconNames.length} icons, ${Math.round(css.length / 1024)}KB css)`,
)
