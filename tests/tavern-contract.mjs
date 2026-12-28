// Local read-only contract test against the adjacent `dsh-tavern` repository.
// Evaluates actual `dsh-tavern` source read-only (no copied/fake offline harness) to verify
// `ctx.tavernUi.components` (14 members) + settings (`ContextCompactionSettings`, `DecisionModelField`,
// `TavernDefaultModelSetting`). Skips with a clear note if absent (`--require-tavern` to fail).

import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { chromium } from 'playwright'

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const FILES = {
  primitives: 'tavern-plugin/src/client/ui/primitives.js',
  spinner: 'tavern-plugin/src/client/spinner.js',
  settingsUi: 'tavern-plugin/src/client/settings-ui.js',
  inlineField: 'tavern-plugin/src/client/inline-field.js',
  decisionModels: 'tavern-plugin/src/client/features/decision-models.js',
  pluginExtensions: 'tavern-plugin/src/client/features/plugin-extensions.js',
  settings: 'tavern-plugin/src/client/features/settings.js',
}
const KEYS = [
  'Slider', 'Segmented', 'Switch', 'SearchBox', 'Icon', 'Spinner', 'EmptyState',
  'DecisionModelField', 'Button', 'Badge', 'Tabs', 'FieldRow', 'Section', 'placeFloating',
]

function parseArgs(argv) {
  let requireTavern = false, rootArg = null
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--require-tavern') requireTavern = true
    else if (argv[i] === '--tavern-root' && argv[i + 1]) rootArg = argv[++i]
    else if (argv[i].startsWith('--tavern-root=')) rootArg = argv[i].slice(14)
  }
  return { requireTavern, tavernRoot: resolve(rootArg || process.env.DSH_TAVERN_ROOT || resolve(repoRoot, '..', 'dsh-tavern')) }
}

function extractFn(src, name) {
  const m = new RegExp(`function\\s+${name}\\s*\\(`).exec(src)
  if (!m) throw new Error(`Function ${name} not found in dsh-tavern source`)
  let start = -1, depth = 0, mode = 'code'
  for (let i = m.index; i < src.length; i++) {
    const c = src[i], n = src[i + 1]
    if (mode === 'line') { if (c === '\n') mode = 'code'; continue }
    if (mode === 'block') { if (c === '*' && n === '/') { mode = 'code'; i++ } continue }
    if (mode === 'sq' || mode === 'dq' || mode === 'tpl') {
      if (c === '\\') { i++; continue }
      if ((mode === 'sq' && c === "'") || (mode === 'dq' && c === '"') || (mode === 'tpl' && c === '`')) mode = 'code'
      continue
    }
    if (c === '/' && n === '/') { mode = 'line'; i++; continue }
    if (c === '/' && n === '*') { mode = 'block'; i++; continue }
    if (c === "'" || c === '"' || c === '`') { mode = c === "'" ? 'sq' : c === '"' ? 'dq' : 'tpl'; continue }
    if (c === '{') { if (start < 0) start = i; depth++ }
    else if (c === '}' && --depth === 0 && start >= 0) return src.slice(m.index, i + 1)
  }
  throw new Error(`Unterminated function ${name} in dsh-tavern source`)
}

const { requireTavern, tavernRoot } = parseArgs(process.argv.slice(2))
const missing = Object.values(FILES).filter((rel) => !existsSync(resolve(tavernRoot, rel)))
if (missing.length) {
  const note = `tavern-contract skipped: adjacent dsh-tavern not found at ${tavernRoot} (missing ${missing[0]}). Set DSH_TAVERN_ROOT=/path/to/dsh-tavern to run.`
  if (requireTavern) { console.error(note); process.exit(1) }
  console.log(note)
  process.exit(0)
}

const src = Object.fromEntries(await Promise.all(
  Object.entries(FILES).map(async ([k, rel]) => [k, await readFile(resolve(tavernRoot, rel), 'utf8')]),
))
const factorySource = `return function(React, ReactDOM, rpc) {
  const tavernPluginBoundary = () => ({ children }) => children, tavernPluginAllowed = () => true, tavernErrorHub = { report() {} };
  const voiceChannel = { hold() { return () => {}; } };
  const tavernReading = { units: () => Promise.resolve([]), voices: () => Promise.resolve([]), prepare: () => Promise.resolve(), play: () => Promise.resolve({ ended: true }), pause() {}, resume() {}, stop() {}, tune() {} };
  ${src.primitives}\n${src.spinner}\n${src.settingsUi}\n${src.inlineField}\n${src.decisionModels}
  ${extractFn(src.pluginExtensions, 'createTavernUiExtensions')}
  ${['TavernSettingRow', 'ContextCompactionSettings', 'backgroundModelLabel', 'TavernDefaultModelSetting'].map((fn) => extractFn(src.settings, fn)).join('\n')}
  return { ctx: { tavernUi: createTavernUiExtensions().service }, ContextCompactionSettings, TavernDefaultModelSetting };
};`

const reactBundle = (await build({
  stdin: { contents: `import * as React from 'react'; import * as ReactDOM from 'react-dom'; import { createRoot } from 'react-dom/client'; window.__R__ = { React, ReactDOM, createRoot };`, resolveDir: repoRoot, loader: 'js' },
  bundle: true, format: 'iife', platform: 'browser', write: false, define: { 'process.env.NODE_ENV': '"production"' },
})).outputFiles[0].text

const { installWorkbenchUi } = await import(resolve(tavernRoot, 'tests/fixtures/workbench-ui.mjs'))
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
  page.setDefaultTimeout(5000)
  const pageErrors = []
  page.on('pageerror', (e) => pageErrors.push(e.message))
  await page.setContent('<!doctype html><html><body><div id="app"></div></body></html>')
  await page.addScriptTag({ content: reactBundle })

  await page.evaluate(() => { window.modules = { react: window.__R__.React, 'react-dom': window.__R__.ReactDOM } })
  await installWorkbenchUi(page)
  const setup = await page.evaluate(({ factorySource }) => {
    const { React, ReactDOM, createRoot } = window.__R__, h = React.createElement
    const state = {
      compaction: { mode: 'manual', rounds: 20, percent: 80, retainRounds: 10 },
      decision: {
        config: { provider: 'openai', model: 'gpt-4o-mini' },
        providers: { openai: { protocol: 'openai', model: 'gpt-4o-mini' }, gemini: { protocol: 'gemini', model: 'gemini-2.5-flash' } },
        connections: [{ provider: 'openai', model: 'gpt-4o-mini', endpointUrl: 'https://api.example/v1' }, { provider: 'gemini', model: 'gemini-2.5-flash', endpointUrl: 'https://gemini.example/v1' }],
        selections: {},
      },
      catalog: [{ provider: 'openai', providerName: 'OpenAI', models: [{ id: 'gpt-5', name: 'GPT-5' }] }],
      events: [], modelSelection: null,
    }
    const rpc = async (method, params) => {
      if (method === 'getTavernSettings') return { settings: { contextCompaction: { ...state.compaction } } }
      if (method === 'getNarrativeDamperSettings') return structuredClone(state.decision)
      if (method === 'getBackgroundModelReasoning') return { reasoning: { efforts: [{ id: 'low', name: '低' }, { id: 'high', name: '高' }] } }
      if (method === 'updateTavernSettings') {
        const patch = params?.patch || {}
        if (patch.contextCompaction) state.compaction = { ...state.compaction, ...patch.contextCompaction }
        if (patch.modModelSelection) state.decision.selections[patch.modModelSelection.slotId] = patch.modModelSelection.selection
        return { settings: { contextCompaction: { ...state.compaction } } }
      }
      throw new Error(`Unexpected RPC: ${method}`)
    }
    tavernModernUi.setGlobalTavernBridge({ rpc, t: (key, args, fallback) => fallback || key, isZh: () => true })
    const rt = new Function(factorySource)()(React, ReactDOM, rpc), C = rt.ctx.tavernUi.components
    const floating = {
      below: C.placeFloating({ left: 120, right: 240, top: 80, bottom: 112 }, { width: 200, height: 180 }, { width: 1280, height: 800 }, { mode: 'vertical', gap: 4, edge: 8, offsetX: -6 }),
      flip: C.placeFloating({ left: 100, right: 200, top: 680, bottom: 710 }, { width: 220, height: 240 }, { width: 1280, height: 800 }, { mode: 'vertical', gap: 4, edge: 8, offsetX: -6 }),
      right: C.placeFloating({ left: 100, right: 200, top: 120, bottom: 160 }, { width: 300, height: 200 }, { width: 1280, height: 800 }, { mode: 'beside', gap: 10, edge: 8, offsetY: -8 }),
      left: C.placeFloating({ left: 1000, right: 1200, top: 120, bottom: 160 }, { width: 300, height: 200 }, { width: 1280, height: 800 }, { mode: 'beside', gap: 10, edge: 8, offsetY: -8 }),
    }
    function Harness() {
      const [rate, setRate] = React.useState(1), [mode, setMode] = React.useState('narrator'), [auto, setAuto] = React.useState(false)
      const [query, setQuery] = React.useState(''), [tab, setTab] = React.useState('voice'), [sel, setSel] = React.useState(null)
      return h('main', null,
        h(C.Section, { title: '插件合约', actions: h(C.Badge, { tone: 'accent' }, 'v14') },
          h(C.Tabs, { label: '分页', value: tab, items: [{ id: 'voice', label: '朗读' }, { id: 'dice', label: '骰子' }], onChange: (v) => { setTab(v); state.events.push(['tab', v]) } }),
          h(C.FieldRow, { label: '语速' }, h(C.Slider, { label: '语速', min: 0.5, max: 2, step: 0.25, value: rate, onChange: setRate, onCommit: (v) => state.events.push(['slider', v]) })),
          h(C.Segmented, { label: '声线', value: mode, options: [['narrator', '旁白'], ['figure', '角色']], onChange: (v) => { setMode(v); state.events.push(['seg', v]) } }),
          h(C.Switch, { label: '自动朗读', checked: auto, onChange: (v) => { setAuto(v); state.events.push(['switch', v]) } }),
          h(C.SearchBox, { label: '搜索条目', value: query, onChange: (v) => { setQuery(v); state.events.push(['search', v]) } }),
          h(C.Button, { variant: 'primary', onClick: () => state.events.push(['btn']) }, h(C.Icon, { name: 'play', size: 14 }), '试听'),
          h(C.Spinner, { label: '加载中', delay: 0 }),
          query ? h(C.EmptyState, { query, onClear: () => { setQuery(''); state.events.push(['clear']) } }) : null,
          h(C.DecisionModelField, { slotId: 'fate-dice', onSaved: () => state.events.push(['decisionSaved']) })),
        h(rt.ContextCompactionSettings),
        h(rt.TavernDefaultModelSetting, { label: '后台模型', fallback: '跟随前台', selection: sel, catalog: state.catalog, onChange: (next) => { setSel(next); state.modelSelection = next } }))
    }
    createRoot(document.getElementById('app')).render(h(Harness))
    window.__STATE__ = state
    return { frozen: Object.isFrozen(C), keys: Object.keys(C), allFn: Object.values(C).every((v) => typeof v === 'function'), floating }
  }, { factorySource })

  assert.equal(setup.frozen, true, 'ctx.tavernUi.components must be frozen')
  assert.deepEqual(setup.keys, KEYS, 'ctx.tavernUi.components must expose exact 14 keys')
  assert.equal(setup.allFn, true, 'every ctx.tavernUi.components member must be a function')
  assert.deepEqual({ up: setup.floating.below.up, left: setup.floating.below.left, top: setup.floating.below.top }, { up: false, left: 114, top: 116 })
  assert.equal(setup.floating.flip.up, true)
  assert.equal(setup.floating.right.side, 'right')
  assert.equal(setup.floating.left.side, 'left')

  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))))
  assert.deepEqual(pageErrors, [])
  await page.getByRole('slider', { name: '语速' }).focus()
  await page.keyboard.press('ArrowRight')
  await page.getByRole('radio', { name: '角色' }).click()
  await page.getByRole('switch', { name: '自动朗读' }).click()
  await page.getByRole('searchbox', { name: '搜索条目' }).fill('灯塔')
  await page.getByRole('button', { name: '清除搜索' }).click()
  await page.getByRole('tab', { name: '骰子' }).click()
  await page.getByRole('button', { name: '试听' }).click()
  assert.equal(await page.getByRole('status', { name: '加载中' }).count(), 1)
  await page.getByRole('button', { name: /^决策模型：/ }).click()
  await page.getByRole('menuitemradio', { name: 'gemini-2.5-flash' }).click()
  await page.getByRole('button', { name: '压缩模式', exact: true }).click()
  await page.getByRole('menuitemradio', { name: '每 N 轮自动压缩' }).click()
  const rounds = page.getByRole('textbox', { name: '剧情轮数' })
  await rounds.fill('30')
  await rounds.press('Enter')
  await page.getByRole('button', { name: /^后台模型：/ }).click()
  await page.getByRole('menuitemradio', { name: 'GPT-5' }).click()
  await page.waitForFunction(() => !document.querySelector('[aria-label^="后台模型推理强度："]')?.disabled)
  await page.getByRole('button', { name: /^后台模型推理强度：/ }).click()
  await page.getByRole('menuitemradio', { name: '高' }).click()

  const st = await page.evaluate(() => window.__STATE__)
  assert.deepEqual(pageErrors, [], `unexpected pageerrors: ${pageErrors.join('; ')}`)
  assert.deepEqual(st.events, [['slider', 1.25], ['seg', 'figure'], ['switch', true], ['search', '灯塔'], ['clear'], ['tab', 'dice'], ['btn'], ['decisionSaved']])
  assert.deepEqual(st.decision.selections['fate-dice'], { provider: 'gemini', model: 'gemini-2.5-flash' })
  assert.equal(st.compaction.mode, 'rounds')
  assert.equal(st.compaction.rounds, 30)
  assert.deepEqual(st.modelSelection, { provider: 'openai', model: 'gpt-5', reasoningEffort: 'high' })
  console.log(`tavern-contract passed (read-only ${tavernRoot}: 14 components + DecisionModelField + ContextCompactionSettings + TavernDefaultModelSetting)`)
} finally {
  await browser.close()
}
