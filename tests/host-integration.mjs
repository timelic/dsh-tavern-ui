import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import vm from 'node:vm'
import { build, transform } from 'esbuild'
import { chromium } from 'playwright'
import { DSH_BASELINE_VERSION, DSH_PACKAGE_NAME, loadDshPrimitivesManifest } from './fixtures/host/strict-dsh-host.mjs'

const repoRoot = resolve('.')
const manifest = loadDshPrimitivesManifest()
const tokensCss = readFileSync(createRequire(import.meta.url).resolve('@seekbuddy/dsh-ui/tokens.css'), 'utf8')
const esbuildBase = { absWorkingDir: repoRoot, bundle: true, platform: 'browser', format: 'iife', write: false }

// 1. Bundle `kit/dist/host.mjs` in Tavern's `@include-esm` shape (no inlined React/DSH peers)
const esmBuild = await build({
  ...esbuildBase,
  stdin: { contents: "export { createHostUI, css, layeredCss, wrapLayer } from './kit/dist/host.mjs'", resolveDir: repoRoot, loader: 'js' },
  globalName: 'dshTavernUiHost',
  metafile: true,
})
assert.deepEqual(Object.keys(esmBuild.metafile.inputs).sort(), ['<stdin>', 'kit/dist/host.mjs'])
const iifeFragment = esmBuild.outputFiles[0].text

// 2. Embed in Tavern-shaped `window.__ModuleLoader__.load` bundle + Tavern minify transform
const tavernSource = `window.__ModuleLoader__.load({
  id: "dsh-tavern-plugin",
  factory: (require) => {
    const PREAMBLE = "@layer dsh.host, dsh.tokens, dsh.base, dsh.primitives, dsh.shell, dsh.features, dsh.plugins, dsh.skin, dsh.responsive;\\n";
    ${iifeFragment}
    function installHostStyles(doc) {
      const key = "dsh-tavern-ui/host.css", cssText = PREAMBLE + dshTavernUiHost.layeredCss;
      let el = doc.head.querySelector('style[data-plugin-css="' + key + '"]');
      if (!el) {
        el = Object.assign(doc.createElement("style"), { textContent: cssText });
        Object.assign(el.dataset, { plugin: "dsh-tavern-plugin", pluginCss: key });
        doc.head.appendChild(el);
        return { created: true, updated: false };
      }
      return el.textContent !== cssText ? (el.textContent = cssText, { created: false, updated: true }) : { created: false, updated: false };
    }
    if (typeof document !== "undefined") installHostStyles(document);
    const requested = [];
    const ui = dshTavernUiHost.createHostUI((id) => (requested.push(id), require(id)));
    return { ui, hostEntry: dshTavernUiHost, installHostStyles, requestedModules: [...new Set(requested)].sort() };
  },
});`
const minified = await transform(tavernSource, {
  loader: 'js', minifyWhitespace: true, minifySyntax: true, minifyIdentifiers: false, legalComments: 'none', charset: 'utf8', sourcefile: 'client.js',
})
new vm.Script(minified.code, { filename: 'client.js' })

// 3. Bundle single shared host React + real `@seekbuddy/dsh-ui` & `/icons` filtered by manifest
const hostRuntimeBuild = await build({
  ...esbuildBase,
  define: { 'process.env.NODE_ENV': '"production"' },
  stdin: {
    resolveDir: repoRoot,
    loader: 'js',
    contents: `
      import * as React from 'react'
      import * as ReactDOM from 'react-dom'
      import * as ReactDOMClient from 'react-dom/client'
      import * as ReactJSXRuntime from 'react/jsx-runtime'
      import * as dshUi from '@seekbuddy/dsh-ui'
      import * as dshIcons from '@seekbuddy/dsh-ui/icons'
      const manifestExports = ${JSON.stringify(manifest.exports)}, manifestSet = new Set(manifestExports)
      const dshSource = Object.assign(Object.create(null), dshUi, dshIcons)
      function createStrictDshPrimitives(omit = []) {
        const omitSet = new Set(omit), out = Object.create(null)
        for (const name of omitSet) if (!manifestSet.has(name)) throw new Error('Unknown manifest export: ' + name)
        for (const name of manifestExports) if (!omitSet.has(name) && Object.hasOwn(dshSource, name)) out[name] = dshSource[name]
        return Object.freeze(out)
      }
      const modules = Object.assign(Object.create(null), {
        react: React, 'react-dom': ReactDOM, 'react-dom/client': ReactDOMClient, 'react/jsx-runtime': ReactJSXRuntime,
        ${JSON.stringify(DSH_PACKAGE_NAME)}: createStrictDshPrimitives(),
      })
      window.__hostRuntime = { modules, createStrictDshPrimitives }
      window.__hostRequire = (id) => {
        if (id.startsWith('@seekbuddy/')) throw new Error('Unexpected @seekbuddy/* request: ' + id)
        if (!(id in modules)) throw new Error('Missing host module: ' + id)
        return modules[id]
      }
      window.__ModuleLoader__ = { load: (def) => { window.__tavernPluginDef = def } }`,
  },
})

// 4. Verify in Chromium: idempotent CSS, shared React, cascade layers, SettingRow keyboard, strict missing-export
const browser = await chromium.launch()
try {
  const page = await browser.newPage({ locale: 'zh-CN' })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`))
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`console.error: ${m.text()}`) })

  await page.setContent('<!doctype html><html lang="zh-CN"><head><meta charset="utf-8" /></head><body><button id="focus-start" type="button">start</button><main id="host-root"></main><section id="neg-root"></section></body></html>')
  await page.addStyleTag({ content: `@layer dsh.tokens { ${tokensCss} }` })
  await page.addScriptTag({ content: hostRuntimeBuild.outputFiles[0].text })
  await page.addScriptTag({ content: minified.code })

  const boot = await page.evaluate(() => {
    const def = window.__tavernPluginDef
    if (!def || def.id !== 'dsh-tavern-plugin') throw new Error('Plugin not registered')
    const first = def.factory(window.__hostRequire)
    const mutations = []
    const obs = new MutationObserver((rs) => mutations.push(...rs))
    obs.observe(document.head, { childList: true, subtree: true, characterData: true })
    const second = def.factory(window.__hostRequire)
    const third = second.installHostStyles(document)
    obs.disconnect()
    window.__tavernPlugin = second
    const styles = document.head.querySelectorAll('style[data-plugin-css="dsh-tavern-ui/host.css"]')
    return {
      requestedModules: second.requestedModules, exportCount: Object.keys(second.ui).length,
      sameExportCount: Object.keys(first.ui).length === Object.keys(second.ui).length,
      styleCount: styles.length, styleHasLayer: styles[0]?.textContent?.includes('@layer dsh.primitives {') ?? false,
      headMutations: mutations.length, third,
    }
  })
  assert.deepEqual(boot.requestedModules, [DSH_PACKAGE_NAME, 'react', 'react-dom', 'react/jsx-runtime'])
  assert(boot.sameExportCount && boot.exportCount >= 100)
  assert.deepEqual(
    { styleCount: boot.styleCount, styleHasLayer: boot.styleHasLayer, headMutations: boot.headMutations, third: boot.third },
    { styleCount: 1, styleHasLayer: true, headMutations: 0, third: { created: false, updated: false } },
  )

  await page.evaluate(() => {
    const React = window.__hostRuntime.modules.react
    const { createRoot } = window.__hostRuntime.modules['react-dom/client']
    const { ui } = window.__tavernPlugin
    const h = React.createElement
    const HostCtx = React.createContext('missing-context')
    const Probe = () => h('span', { 'data-testid': 'shared-ctx' }, React.useContext(HostCtx))
    function App() {
      const [s, setS] = React.useState({ threshold: 2, committed: 2, changes: [], commits: [], autoSave: false, clicks: 0 })
      return h(HostCtx.Provider, { value: 'host-shared-react-ok' },
        h(ui.Section, { title: '上下文设置', variant: 'settings' },
          h(ui.SettingRow, { title: '上下文压缩阈值', description: h(Probe) },
            h(ui.NumberInput, {
              label: '压缩阈值', value: s.threshold, min: 1, max: 10, step: 1,
              onValueChange: (v) => setS((p) => ({ ...p, threshold: v, changes: [...p.changes, v] })),
              onValueCommitted: (v) => setS((p) => ({ ...p, committed: v, commits: [...p.commits, v] })),
            }),
          ),
          h(ui.SettingRow, { title: '自动保存草稿', description: '键盘 Space / Enter 切换' },
            h(ui.Switch, { label: '自动保存草稿', checked: s.autoSave, onChange: (autoSave) => setS((p) => ({ ...p, autoSave })) }),
          ),
          h(ui.SettingRow, { title: '高级压缩选项', description: '回车或空格触发整行操作', chevron: true, onClick: () => setS((p) => ({ ...p, clicks: p.clicks + 1 })) }),
        ),
        h('output', { 'data-testid': 'state' }, JSON.stringify(s)),
      )
    }
    createRoot(document.getElementById('host-root')).render(h(App))
  })
  await page.getByTestId('shared-ctx').waitFor()
  assert.equal(await page.getByTestId('shared-ctx').textContent(), 'host-shared-react-ok')

  const domCheck = await page.evaluate(() => {
    const row = document.querySelector('#host-root .Section_settingRow')
    const beforeDisplay = getComputedStyle(row).display
    const beforeMinHeight = getComputedStyle(row).minHeight
    const override = Object.assign(document.createElement('style'), { textContent: '@layer dsh.features { #host-root .Section_settingRow { min-height: 64px; } }' })
    document.head.appendChild(override)
    const afterMinHeight = getComputedStyle(row).minHeight
    override.remove()
    return {
      beforeDisplay, beforeMinHeight, afterMinHeight,
      realIcons: document.querySelectorAll('#host-root svg[data-icon^="dsw-icon-"] path').length,
      realSwitchThumb: Boolean(document.querySelector('#host-root [role="switch"] span')),
    }
  })
  assert.deepEqual(domCheck, { beforeDisplay: 'flex', beforeMinHeight: '52px', afterMinHeight: '64px', realIcons: domCheck.realIcons, realSwitchThumb: true })
  assert(domCheck.realIcons >= 2, 'expected real bundled @seekbuddy/dsh-ui/icons SVGs')

  const expectFocused = async (loc) => assert.equal(await loc.evaluate((el) => el === document.activeElement), true)
  await page.locator('#focus-start').focus()
  await page.keyboard.press('Tab')
  const numInput = page.getByRole('textbox', { name: '压缩阈值' })
  await expectFocused(numInput)
  for (const k of ['ArrowUp', 'ArrowUp', 'ArrowDown']) await page.keyboard.press(k)
  assert.equal(await numInput.inputValue(), '3')

  await page.keyboard.press('Tab')
  const sw = page.getByRole('switch', { name: '自动保存草稿' })
  await expectFocused(sw)
  assert.equal(await sw.getAttribute('aria-checked'), 'false')
  await page.keyboard.press('Space')
  assert.equal(await sw.getAttribute('aria-checked'), 'true')
  await page.keyboard.press('Enter')
  assert.equal(await sw.getAttribute('aria-checked'), 'false')

  await page.keyboard.press('Tab')
  await expectFocused(page.getByRole('button', { name: /高级压缩选项/ }))
  await page.keyboard.press('Enter')
  await page.keyboard.press('Space')

  assert.deepEqual(JSON.parse(await page.getByTestId('state').textContent()), {
    threshold: 3, committed: 3, changes: [3, 4, 3], commits: [3, 4, 3], autoSave: false, clicks: 2,
  })
  assert.deepEqual(errors, [], `Unexpected browser errors: ${errors.join('; ')}`)

  // 5. Strict missing-export negative test inside bundled Tavern IIFE runtime
  const neg = await page.evaluate(async (pkgName) => {
    const React = window.__hostRuntime.modules.react
    const { createRoot } = window.__hostRuntime.modules['react-dom/client']
    const broken = window.__hostRuntime.createStrictDshPrimitives(['DropZone', 'IconPlusOutlineRegular'])
    const brokenUi = window.__tavernPlugin.hostEntry.createHostUI((id) => (id === pkgName ? broken : window.__hostRequire(id)))
    let caught = null
    class Boundary extends React.Component {
      state = { err: null }
      static getDerivedStateFromError(err) { return { err } }
      componentDidCatch(err) { caught = String(err?.message || err) }
      render() { return this.state.err ? React.createElement('div', { 'data-testid': 'caught' }, 'caught') : this.props.children }
    }
    createRoot(document.getElementById('neg-root')).render(
      React.createElement(Boundary, null, React.createElement(brokenUi.NumberInput, { label: 'broken', defaultValue: 2 })),
    )
    await new Promise((r) => setTimeout(r, 50))
    return { dropZoneUndef: brokenUi.DropZone === undefined, unknownUndef: broken.__NonExistentExport__ === undefined, caught, fallback: Boolean(document.querySelector('[data-testid="caught"]')) }
  }, DSH_PACKAGE_NAME)
  assert.deepEqual({ dropZoneUndef: neg.dropZoneUndef, unknownUndef: neg.unknownUndef, fallback: neg.fallback }, { dropZoneUndef: true, unknownUndef: true, fallback: true })
  assert(typeof neg.caught === 'string' && neg.caught.length > 0)

  console.log(`host integration passed (DSH ${DSH_BASELINE_VERSION}, @include-esm IIFE ${Math.round(iifeFragment.length / 1024)}KB, real @seekbuddy/dsh-ui + icons, shared React ok, CSS injected once, SettingRow keyboard ok, strict missing-export caught)`)
} finally {
  await browser.close()
}
