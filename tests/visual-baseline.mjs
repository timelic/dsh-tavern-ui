// No-server Playwright visual baseline & semantic token override check for built `@dsh-tavern/ui`.
// Verifies light/dark x desktop/phone screenshots, geometry/overflow, artifact sizes, and
// `--dsh-ui-*` host overrides directly on kit elements that consume each variable. Outputs to git-ignored `dist/visual-baseline/`.

import assert from 'node:assert/strict'
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { build } from 'esbuild'
import { chromium } from 'playwright'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const kitDist = resolve(root, 'kit/dist')
const outDir = resolve(root, 'dist/visual-baseline')
const ARTIFACTS = ['index.js', 'index.css', 'tokens/standalone.css', 'tokens/dsh-host.css', 'layer-style.mjs']

const sizes = {}
for (const name of ARTIFACTS) {
  const buf = await readFile(resolve(kitDist, name)).catch(() => { throw new Error(`Missing kit/dist/${name}. Run "npm run kit" first.`) })
  sizes[name] = { bytes: buf.length, gzipBytes: gzipSync(buf, { level: 9 }).length }
}
const [tokensCss, kitCss] = await Promise.all([readFile(resolve(kitDist, 'tokens/standalone.css'), 'utf8'), readFile(resolve(kitDist, 'index.css'), 'utf8')])

const cssAudit = {
  dshUiRefs: (kitCss.match(/var\(--dsh-ui-/g) || []).length,
  dswRefs: (kitCss.match(/var\(--dsw-/g) || []).length,
  hasStaticPalette: kitCss.includes('--dsw-static-'),
  hasImportant: kitCss.includes('!important'),
  hasGlobalDshUi: /(?:^|[}\s])(?::root|body)\s*\{[^}]*--dsh-ui-/s.test(kitCss),
}
const hostCss = await readFile(resolve(kitDist, 'tokens/dsh-host.css'), 'utf8')
assert(cssAudit.dshUiRefs > 0 && cssAudit.dswRefs === 0 && hostCss.includes('var(--dsw-'))
assert.equal(cssAudit.hasStaticPalette, false, 'kit/dist/index.css must not reference --dsw-static-*')
for (const declaration of kitCss.match(/[^;{}]*!important/g) || []) {
  assert.match(declaration.trim(), /^(corner-shape: round|animation: none) !important$/)
}
assert.equal(cssAudit.hasGlobalDshUi, false, 'kit/dist/index.css must not declare global :root/body --dsh-ui-* overrides')

const harnessJs = (await build({
  stdin: {
    contents: `
import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Alert, Button, Checkbox, Combobox, Divider, Field, IconButton, Input, NumberInput, Popover, SearchInput, Section, Select, SettingRow, Slider, Switch, Text, Textarea } from './kit/dist/index.js'
const OPTS = [{ id: 'chat', label: 'DeepSeek Chat' }, { id: 'reasoner', label: 'DeepSeek Reasoner' }]
const COMBO = [{ value: 'chat', label: 'DeepSeek Chat', group: '官方' }, { value: 'local', label: '本地微调模型', group: '自定义' }]
function App() {
  const [q, setQ] = useState('灯塔'), [sel, setSel] = useState('chat'), [combo, setCombo] = useState('chat')
  const [num, setNum] = useState(10), [on, setOn] = useState(true), [chk, setChk] = useState(true), [vol, setVol] = useState(65)
  const h = React.createElement
  return h('main', { className: 'dt-scope vb', 'data-ready': '1' },
    h(Text, { as: 'h1', variant: 'title' }, '@dsh-tavern/ui Visual Baseline'),
    h(Text, { variant: 'secondary', tone: 'accent', 'data-m': 'accent-text' }, 'Semantic accent token probe'),
    h('div', { className: 'vb-row' },
      h(Button, { variant: 'primary', 'data-m': 'btn-md' }, '保存'),
      h(Button, { variant: 'secondary', danger: true, 'data-m': 'btn-danger' }, '删除'),
      h(IconButton, { name: 'settings', label: '设置', tooltip: false, 'data-m': 'icon-md' }),
      h('div', { className: 'vb-w' }, h(Input, { defaultValue: '林舟', 'aria-label': '角色名', 'data-m': 'input-md' })),
      h('div', { className: 'vb-w' }, h(SearchInput, { label: '搜索', value: q, onChange: (e) => setQ(e.target.value), onClear: () => setQ(''), 'data-m': 'search-md' })),
      h(Select, { label: '模型', variant: 'outline', options: OPTS, value: sel, onValueChange: setSel, 'data-m': 'select-md' }),
      h(Combobox, { label: '精修', options: COMBO, value: combo, onValueChange: setCombo, 'data-m': 'combo-md' }),
      h(NumberInput, { label: '轮数', value: num, min: 0, max: 50, unit: '轮', onValueChange: setNum, 'data-m': 'num-md' }),
      h(Switch, { checked: on, onCheckedChange: setOn, label: '自动整理' }),
      h(Checkbox, { checked: chk, onCheckedChange: setChk, label: '记住' })),
    h('div', { className: 'vb-row' },
      h(Button, { size: 'sm', variant: 'primary', 'data-m': 'btn-sm' }, '应用'),
      h(IconButton, { size: 'sm', name: 'edit', label: '编辑', tooltip: false, 'data-m': 'icon-sm' }),
      h('div', { className: 'vb-w' }, h(SearchInput, { size: 'sm', label: '紧凑搜索', value: q, onChange: (e) => setQ(e.target.value), onClear: () => setQ(''), 'data-m': 'search-sm' })),
      h(Select, { size: 'sm', variant: 'outline', label: '紧凑', options: OPTS, value: sel, onValueChange: setSel, 'data-m': 'select-sm' }),
      h(Combobox, { size: 'sm', label: '紧凑精修', options: COMBO, value: combo, onValueChange: setCombo, 'data-m': 'combo-sm' }),
      h(NumberInput, { size: 'sm', label: '阈值', value: num, min: 0, max: 50, onValueChange: setNum, 'data-m': 'num-sm' })),
    h(Divider),
    h(Field, { label: '角色简介', description: '用于开场设定', error: '请输入有效摘要' },
      h(Textarea, { defaultValue: '海岸灯塔与旧地图。', 'data-m': 'textarea' })),
    h(Section, { title: '运行设置', variant: 'settings' },
      h(SettingRow, { title: '朗读音量', note: '随剧情自动调节' }, h(Slider, { value: vol, min: 0, max: 100, onValueChange: setVol, label: '音量' })),
      h(SettingRow, { title: '弹层继承' },
        h(Popover, { label: '打开弹层', trigger: h(Button, { size: 'sm', variant: 'outline', 'data-m': 'pop-btn' }, '打开弹层'), title: '顶层弹层', description: '继承 --dsh-ui-* 语义变量' },
          h(Text, { variant: 'secondary' }, 'Top-layer content')))),
    h(Alert, { tone: 'neutral', title: '中性提示' }, '验证 sunken 表面与次级文字语义变量。'))
}
createRoot(document.getElementById('root')).render(React.createElement(App))`,
    resolveDir: root, loader: 'js',
  },
  bundle: true, format: 'iife', platform: 'browser', write: false, define: { 'process.env.NODE_ENV': '"production"' },
})).outputFiles[0].text

const harnessCss = `html,body{margin:0;background:var(--dsh-ui-bg,var(--dsw-alias-bg-base));color:var(--dsh-ui-text,var(--dsw-alias-label-primary));font-family:var(--dsw-font-family)}
.vb{max-width:1120px;margin:0 auto;padding:16px;display:flex;flex-direction:column;gap:14px}.vb-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px}.vb-w{width:168px;max-width:100%}`

const MATRIX = [
  { id: 'desktop-light', width: 1280, height: 860, dark: false, hasTouch: false },
  { id: 'desktop-dark', width: 1280, height: 860, dark: true, hasTouch: false },
  { id: 'mobile-light', width: 390, height: 844, dark: false, hasTouch: true },
  { id: 'mobile-dark', width: 390, height: 844, dark: true, hasTouch: true },
]
const OVERRIDE = {
  '--dsh-ui-surface-raised': 'rgb(248, 240, 225)',
  '--dsh-ui-bg': 'rgb(250, 245, 236)', '--dsh-ui-surface': 'rgb(243, 235, 222)', '--dsh-ui-surface-sunken': 'rgb(235, 224, 206)',
  '--dsh-ui-text': 'rgb(42, 31, 24)', '--dsh-ui-text-secondary': 'rgb(92, 74, 60)', '--dsh-ui-text-muted': 'rgb(138, 118, 102)',
  '--dsh-ui-border': 'rgb(186, 166, 144)', '--dsh-ui-border-strong': 'rgb(146, 122, 98)',
  '--dsh-ui-accent': 'rgb(168, 72, 46)', '--dsh-ui-error': 'rgb(178, 36, 48)',
}

async function mountPage(browser, spec) {
  const ctx = await browser.newContext({ viewport: { width: spec.width, height: spec.height }, colorScheme: spec.dark ? 'dark' : 'light', reducedMotion: 'reduce', hasTouch: spec.hasTouch })
  const page = await ctx.newPage()
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.setContent(`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body${spec.dark ? ' data-ds-dark-theme=""' : ''}><div id="root"></div></body></html>`)
  for (const content of [tokensCss, kitCss, harnessCss]) await page.addStyleTag({ content })
  await page.addScriptTag({ content: harnessJs })
  await page.locator('[data-ready="1"]').waitFor()
  return { ctx, page, errors }
}

const readProbe = (page) => page.evaluate(() => {
  const cs = (s) => { const el = typeof s === 'string' ? document.querySelector(s) : s; if (!el) throw new Error(`Missing element: ${s}`); return getComputedStyle(el) }
  const popTitle = document.querySelector('[role="dialog"] [class*="popTitle"]')
  const popHeader = document.querySelector('[role="dialog"] [class*="popHeader"]')
  return {
    bodyBg: cs(document.body).backgroundColor,
    numBg: cs(document.querySelector('[data-m="num-md"]').closest('[class*="numField"]')).backgroundColor,
    numColor: cs(document.querySelector('[data-m="num-md"]').closest('[class*="numField"]')).color,
    searchBg: cs(document.querySelector('[data-m="search-md"]').closest('[class*="searchWrap"]')).backgroundColor,
    searchBorder: cs(document.querySelector('[data-m="search-md"]').closest('[class*="searchWrap"]')).borderTopColor,
    textareaBg: cs('[data-m="textarea"]').backgroundColor,
    textareaBorder: cs('[data-m="textarea"]').borderTopColor,
    cardBg: cs('[class*="groupSettings"]').backgroundColor,
    cardBorder: cs('[class*="groupSettings"]').borderTopColor,
    alertBg: cs('[class*="Alert_alert"]').backgroundColor,
    alertColor: cs('[class*="Alert_alert"]').color,
    labelColor: cs('[class*="formFieldLabel"]').color,
    descColor: cs('[class*="formFieldDesc"]').color,
    errorColor: cs('[class*="formFieldError"]').color,
    dangerColor: cs('[data-m="btn-danger"]').color,
    accentColor: cs('[data-m="accent-text"]').color,
    dividerBg: cs('hr[class*="divider"]').backgroundColor,
    popTitleColor: popTitle ? cs(popTitle).color : null,
    popHeaderBorder: popHeader ? cs(popHeader).borderBottomColor : null,
  }
})

const readGeom = (page) => page.evaluate(() => {
  const frame = (k) => {
    const el = document.querySelector(`[data-m="${k}"]`)
    if (!el) throw new Error(`Missing element: ${k}`)
    if (k.startsWith('num-')) return el.closest('[class*="numField"]') || el
    if (k.startsWith('search-')) return el.closest('[class*="searchWrap"]') || el
    if (k.startsWith('input-')) return el.parentElement || el
    return el
  }
  const rectBox = (el) => { const r = el.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) } }
  const stepBox = (k) => {
    const step = frame(k).querySelector('[class*="numStep"]')
    if (!step) throw new Error(`Missing stepper: ${k}`)
    return rectBox(step)
  }
  const clearBox = (k) => {
    const btn = frame(k).querySelector('[class*="searchClear"]')
    if (!btn) throw new Error(`Missing clear button: ${k}`)
    return rectBox(btn)
  }
  const keys = ['btn-md', 'icon-md', 'input-md', 'search-md', 'select-md', 'combo-md', 'num-md', 'btn-sm', 'icon-sm', 'search-sm', 'select-sm', 'combo-sm', 'num-sm']
  return {
    coarse: window.matchMedia('(pointer: coarse)').matches,
    maxTouchPoints: navigator.maxTouchPoints,
    viewportHeight: window.innerHeight,
    scrollHeight: Math.ceil(Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)),
    overflowX: document.documentElement.scrollWidth - window.innerWidth,
    controls: Object.fromEntries(keys.map((k) => [k, rectBox(frame(k))])),
    steppers: Object.fromEntries(['num-md', 'num-sm'].map((k) => [k, stepBox(k)])),
    searchClears: Object.fromEntries(['search-md', 'search-sm'].map((k) => [k, clearBox(k)])),
    boxSizings: Object.fromEntries(['input-md', 'search-md', 'search-sm'].map((k) => [k, getComputedStyle(frame(k)).boxSizing])),
    inputFontSizes: Object.fromEntries(['input-md', 'search-md', 'search-sm', 'num-md', 'num-sm'].map((k) => [k, getComputedStyle(document.querySelector(`[data-m="${k}"]`)).fontSize])),
  }
})

const assertGeom = (spec, geom, phase = '') => {
  const tag = phase ? `${spec.id} (${phase})` : spec.id
  assert.equal(geom.coarse, spec.hasTouch, `${tag} (pointer: coarse) must be ${spec.hasTouch}`)
  assert.equal(geom.maxTouchPoints > 0, spec.hasTouch, `${tag} hasTouch maxTouchPoints mismatch (${geom.maxTouchPoints})`)
  assert(geom.overflowX <= 1, `${tag} horizontal overflow: ${geom.overflowX}px`)
  for (const [k, b] of Object.entries(geom.controls)) assert(b.w > 0 && b.h > 0, `${tag} ${k} degenerate box`)
  for (const k of ['input-md', 'search-md', 'search-sm']) {
    assert.equal(geom.boxSizings[k], 'border-box', `${tag} ${k} outer box-sizing must be border-box`)
  }
  for (const k of ['search-md', 'search-sm']) {
    assert(geom.searchClears[k].w >= 22 && geom.searchClears[k].h >= 22, `${tag} ${k} clear button must remain visible`)
    assert(geom.searchClears[k].h <= geom.controls[k].h, `${tag} ${k} clear button must fit inside outer box`)
  }
  for (const key of ['btn-md','icon-md','btn-sm','icon-sm']) {
    assert.equal(geom.controls[key].h, spec.hasTouch ? 44 : key.endsWith('sm') ? 28 : 32, tag + ' ' + key)
  }
  if (!spec.hasTouch) {
    for (const k of ['input-md', 'search-md', 'select-md', 'combo-md', 'num-md']) {
      assert.equal(geom.controls[k].h, 32, `${tag} ${k} outer height must be 32px`)
    }
    for (const k of ['search-sm', 'select-sm', 'combo-sm', 'num-sm']) {
      assert.equal(geom.controls[k].h, 28, `${tag} ${k} outer height must be 28px`)
    }
    for (const k of ['num-md', 'num-sm']) {
      assert(geom.steppers[k].w >= 28, `${tag} ${k} stepper width must be >= 28px (got ${geom.steppers[k].w}px)`)
    }
  } else {
    for (const k of ['input-md', 'search-md', 'select-md', 'combo-md', 'num-md', 'search-sm', 'select-sm', 'combo-sm', 'num-sm']) {
      assert(geom.controls[k].h >= 44, `${tag} ${k} coarse outer height must be >= 44px (got ${geom.controls[k].h}px)`)
    }
    for (const k of ['input-md', 'search-md', 'search-sm', 'num-md', 'num-sm']) {
      assert.equal(geom.inputFontSizes[k], '16px', `${tag} ${k} coarse input font-size must be 16px`)
    }
    for (const k of ['num-md', 'num-sm']) {
      assert(geom.steppers[k].w >= 44, `${tag} ${k} coarse stepper width must be >= 44px (got ${geom.steppers[k].w}px)`)
      assert(geom.steppers[k].h >= 42, `${tag} ${k} coarse stepper height must fill frame (got ${geom.steppers[k].h}px)`)
    }
  }
}

async function fitViewportHeight(page, spec) {
  const scrollHeight = await page.evaluate(() => Math.ceil(Math.max(document.documentElement.scrollHeight, document.body.scrollHeight)))
  const captureHeight = Math.max(spec.height, scrollHeight)
  if (captureHeight !== spec.height) await page.setViewportSize({ width: spec.width, height: captureHeight })
  return captureHeight
}

await mkdir(outDir, { recursive: true })
const browser = await chromium.launch()
try {
  const scenarios = {}
  for (const spec of MATRIX) {
    const { ctx, page, errors } = await mountPage(browser, spec)
    try {
      const geom = await readGeom(page)
      assert.deepEqual(errors, [], `${spec.id} errors: ${errors.join('; ')}`)
      assertGeom(spec, geom)
      if (spec.id === 'mobile-light') {
        const readTouchHeights = () => page.evaluate(() => ({
          'input-md': Math.round(document.querySelector('[data-m="input-md"]').parentElement.getBoundingClientRect().height),
          'search-md': Math.round(document.querySelector('[data-m="search-md"]').closest('[class*="searchWrap"]').getBoundingClientRect().height),
          'search-sm': Math.round(document.querySelector('[data-m="search-sm"]').closest('[class*="searchWrap"]').getBoundingClientRect().height),
        }))
        const touchTag = await page.addStyleTag({ content: ':root, body { --dsh-ui-touch-target-min: 48px; }' })
        assert.deepEqual(await readTouchHeights(), { 'input-md': 48, 'search-md': 48, 'search-sm': 48 }, 'coarse --dsh-ui-touch-target-min override must apply to Input/SearchInput')
        await touchTag.evaluate((el) => el.remove())
        assert.deepEqual(await readTouchHeights(), { 'input-md': 44, 'search-md': 44, 'search-sm': 44 }, 'removing --dsh-ui-touch-target-min override must restore 44px')
      }
      const captureHeight = await fitViewportHeight(page, spec)
      const postGeom = await readGeom(page)
      assert.equal(postGeom.viewportHeight, captureHeight, `${spec.id} resized viewport height must match ${captureHeight}px`)
      assert(postGeom.viewportHeight >= postGeom.scrollHeight, `${spec.id} resized viewport (${postGeom.viewportHeight}px) must fit scrollHeight (${postGeom.scrollHeight}px)`)
      assertGeom(spec, postGeom, 'post-resize')
      const probe = await readProbe(page), shot = resolve(outDir, `${spec.id}.png`)
      await page.screenshot({ path: shot, fullPage: false })
      scenarios[spec.id] = { viewport: { width: spec.width, height: spec.height, captureHeight, hasTouch: spec.hasTouch }, overflowX: postGeom.overflowX, controls: postGeom.controls, steppers: postGeom.steppers, bodyBg: probe.bodyBg, labelColor: probe.labelColor, screenshotBytes: (await stat(shot)).size }
    } finally { await ctx.close() }
  }
  assert.notEqual(scenarios['desktop-light'].bodyBg, scenarios['desktop-dark'].bodyBg, 'light/dark body bg must differ')
  assert.notEqual(scenarios['desktop-light'].labelColor, scenarios['desktop-dark'].labelColor, 'light/dark label color must differ')

  const { ctx, page, errors } = await mountPage(browser, MATRIX[0])
  try {
    await page.evaluate(() => {
      const sibling = document.body.appendChild(document.createElement('button'))
      sibling.id = 'outside-root'
      sibling.style.cssText = 'position:fixed;right:4px;top:4px'
      sibling.textContent = '外部区域'
    })
    await page.locator('[data-m="pop-btn"]').click()
    await page.getByRole('dialog').waitFor()
    await page.locator('#outside-root').click()
    await page.getByRole('dialog').waitFor({ state: 'detached' })
    await page.locator('#outside-root').evaluate(node => node.remove())
    await page.locator('[data-m="pop-btn"]').click()
    await page.locator('[role="dialog"]').waitFor()
    const before = await readProbe(page)
    await page.addStyleTag({ content: `:root, body { ${Object.entries(OVERRIDE).map(([k, v]) => `${k}: ${v};`).join(' ')} }` })
    await page.locator('[data-m="search-md"]').focus()
    assert.deepEqual(await readProbe(page), {
      bodyBg: OVERRIDE['--dsh-ui-bg'], numBg: OVERRIDE['--dsh-ui-bg'], numColor: OVERRIDE['--dsh-ui-text'],
      searchBg: OVERRIDE['--dsh-ui-surface-raised'], searchBorder: OVERRIDE['--dsh-ui-accent'],
      textareaBg: OVERRIDE['--dsh-ui-surface-raised'], textareaBorder: OVERRIDE['--dsh-ui-error'],
      cardBg: OVERRIDE['--dsh-ui-surface'], cardBorder: OVERRIDE['--dsh-ui-border'],
      alertBg: OVERRIDE['--dsh-ui-surface-sunken'], alertColor: OVERRIDE['--dsh-ui-text-secondary'],
      labelColor: OVERRIDE['--dsh-ui-text'], descColor: OVERRIDE['--dsh-ui-text-muted'], errorColor: OVERRIDE['--dsh-ui-error'],
      dangerColor: OVERRIDE['--dsh-ui-error'], accentColor: OVERRIDE['--dsh-ui-accent'], dividerBg: OVERRIDE['--dsh-ui-border'],
      popTitleColor: OVERRIDE['--dsh-ui-text'], popHeaderBorder: OVERRIDE['--dsh-ui-border'],
    })
    await fitViewportHeight(page, MATRIX[0])
    await page.screenshot({ path: resolve(outDir, 'desktop-override.png'), fullPage: false })
    await page.evaluate(() => { document.activeElement?.blur?.(); document.querySelectorAll('style')[document.querySelectorAll('style').length - 1]?.remove() })
    assert.deepEqual(await readProbe(page), before, 'removing --dsh-ui-* override must restore exact defaults')
    const sizeTag = await page.addStyleTag({ content: ':root, body { --dsh-ui-control-height-md: 38px; --dsh-ui-control-height-sm: 30px; }' })
    const readInputHeights = () => page.evaluate(() => ({
      'input-md': Math.round(document.querySelector('[data-m="input-md"]').parentElement.getBoundingClientRect().height),
      'search-md': Math.round(document.querySelector('[data-m="search-md"]').closest('[class*="searchWrap"]').getBoundingClientRect().height),
      'search-sm': Math.round(document.querySelector('[data-m="search-sm"]').closest('[class*="searchWrap"]').getBoundingClientRect().height),
    }))
    assert.deepEqual(await readInputHeights(), { 'input-md': 38, 'search-md': 38, 'search-sm': 30 }, '--dsh-ui-control-height-md/sm overrides must apply to Input/SearchInput')
    await sizeTag.evaluate((el) => el.remove())
    assert.deepEqual(await readInputHeights(), { 'input-md': 32, 'search-md': 32, 'search-sm': 28 }, 'removing --dsh-ui-control-height-md/sm overrides must restore 32/28px')
    assert.deepEqual(errors, [], `override errors: ${errors.join('; ')}`)
  } finally { await ctx.close() }

  await writeFile(resolve(outDir, 'report.json'), JSON.stringify({ generatedAt: new Date().toISOString(), sizes, cssAudit, scenarios }, null, 2) + '\n')
  const kb = (n) => `${(n / 1024).toFixed(1)}KB`
  console.log(`visual-baseline passed (${ARTIFACTS.map((k) => `${k}=${kb(sizes[k].bytes)}/${kb(sizes[k].gzipBytes)}gz`).join(', ')}; ${cssAudit.dshUiRefs} --dsh-ui-* refs; outputs -> dist/visual-baseline/)`)
} finally {
  await browser.close()
}
