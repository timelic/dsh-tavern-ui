import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { readFile, readdir } from 'node:fs/promises'
import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const KIT_DIR = path.join(ROOT, 'kit')

// 1. Static architecture assertions
async function runStaticAudit() {
  const pkg = JSON.parse(await readFile(path.join(KIT_DIR, 'package.json'), 'utf8'))
  assert.equal(pkg.dependencies, undefined, 'kit/package.json must have zero runtime dependencies')

  const distCss = await readFile(path.join(KIT_DIR, 'dist/index.css'), 'utf8')
  assert.ok(!distCss.includes('--dsw-'), 'dist/index.css must not contain --dsw-* variables')
  assert.ok(!distCss.includes('--ds-'), 'dist/index.css must not contain --ds-* variables')
  assert.ok(!distCss.includes('anchor-name'), 'dist/index.css must not use CSS Anchor Positioning')
  assert.ok(!distCss.includes('position-anchor'), 'dist/index.css must not use position-anchor')

  const distFiles = (await readdir(path.join(KIT_DIR, 'dist'), { recursive: true, withFileTypes: true }))
    .filter((e) => e.isFile() && /\.(js|mjs)$/.test(e.name))
    .map((e) => path.join(e.parentPath, e.name))

  for (const file of distFiles) {
    const content = await readFile(file, 'utf8')
    assert.ok(!content.includes('@seekbuddy/dsh-ui'), `${file} must not reference @seekbuddy/dsh-ui`)
    assert.ok(!content.includes('showPopover'), `${file} must not call showPopover()`)
    assert.ok(!content.includes(':popover-open'), `${file} must not query :popover-open`)
  }
  console.log('✓ Static audit passed (0 external deps, 0 --dsw-*, 0 :popover-open, 0 CSS Anchor Positioning)')
}

// 2. Real Chromium Playwright verification across Desktop (1280x800) & Phone (390x844)
async function runBrowserAudit() {
  const harnessSource = `
import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  TavernUIProvider, useConfirm, usePrompt, useToast,
  Button, IconButton, Input, SearchInput, Textarea, Switch, Checkbox,
  Badge, Card, Spinner, Avatar, Text, Slider, NumberInput, Progress, Skeleton,
  Dialog, Sheet, Dropdown, Select, Popover, Combobox, ChipInput, ColorPicker,
  ContextMenu, useContextMenu, Tooltip, HelpTip, InlineEdit, InlineAdd, ActionInput, SelectionBar,
  Tabs, Segmented, Alert, FailureNotice, EmptyState,
  Stack, Inline, Grid, Divider, Section, SettingRow, PanelHeader,
  SubpageHeader, Toolbar, MasterDetail, ListItem, Field, Icon,
} from './kit/dist/index.js'

function App() {
  const confirm = useConfirm()
  const prompt = usePrompt()
  const toast = useToast()
  const [selectVal, setSelectVal] = useState('alpha')
  const [tabVal, setTabVal] = useState('t1')
  const [segVal, setSegVal] = useState('a')
  const [sw, setSw] = useState(false)
  const [chk, setChk] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [confirmOut, setConfirmOut] = useState('none')
  const [promptOut, setPromptOut] = useState('none')
  const [inlineVal, setInlineVal] = useState('Initial Title')
  const [chips, setChips] = useState(['tag1'])
  const [combo, setCombo] = useState('opt1')
  const [color, setColor] = useState('#3b6de0')
  const [num, setNum] = useState(10)
  const [sliderVal, setSliderVal] = useState(50)
  const [selectedRow, setSelectedRow] = useState('row1')
  const [actionSubmitted, setActionSubmitted] = useState('')
  const [selCount, setSelCount] = useState(2)

  return (
    <div className="dt-scope" style={{ padding: 16 }}>
      <PanelHeader title="Tavern UI v0.2 Test" badge={<Badge tone="accent">v0.2</Badge>}>
        <Button data-testid="open-dialog" variant="primary" onClick={() => setDialogOpen(true)}>Open Dialog</Button>
        <Button data-testid="open-sheet" onClick={() => setSheetOpen(true)}>Open Sheet</Button>
        <Button data-testid="trigger-toast" onClick={() => toast.show({ title: 'Saved!', tone: 'success' })}>Toast</Button>
        <Button data-testid="trigger-prompt" onClick={async () => {
          const val = await prompt({ title: 'Rename', initialValue: 'Old' })
          setPromptOut(val ?? 'cancelled')
        }}>Prompt</Button>
        <IconButton name="settings" label="Settings" />
      </PanelHeader>

      <div data-testid="confirm-out">{confirmOut}</div>
      <div data-testid="prompt-out">{promptOut}</div>
      <div data-testid="inline-out">{inlineVal}</div>

      <Stack gap={16}>
        <Tabs
          value={tabVal}
          onChange={setTabVal}
          items={[
            { id: 't1', label: 'Settings', badge: 2 },
            { id: 't2', label: 'Library' },
          ]}
        />
        <SearchInput data-testid="stack-search" label="Stack Search" placeholder="Search in stack..." />
        <Segmented
          value={segVal}
          onChange={setSegVal}
          options={[{ value: 'a', label: 'Light' }, { value: 'b', label: 'Dark' }]}
        />

        <div data-testid="narrow-settings" style={{ width: 340, maxWidth: '100%' }}>
          <Section title="Core Controls" variant="settings" help="Help copy">
            <SettingRow title="Enable Feature" description="Toggle description">
              <Switch checked={sw} onChange={setSw} label="Enable Feature" />
            </SettingRow>
            <SettingRow title="玩家称呼">
              <Input data-testid="compact-setting-input" defaultValue="沈砚" aria-label="玩家称呼" />
            </SettingRow>
            <SettingRow title="Select Option">
              <Select
                data-testid="main-select"
                label="Select Option"
                value={selectVal}
                onValueChange={setSelectVal}
                searchable
                options={[
                  { value: 'alpha', label: 'Alpha Option' },
                  { value: 'beta', label: 'Beta Option' },
                ]}
              />
            </SettingRow>
            <SettingRow title="Inline Title">
              <InlineEdit
                data-testid="inline-edit"
                value={inlineVal}
                onCommit={(next) => setInlineVal(next)}
                label="Inline Title"
              />
            </SettingRow>
            <SettingRow title="Checkbox & Number & Slider" layout="vertical">
              <Inline gap={8}>
                <Checkbox checked={chk} onChange={setChk} label="Agree" />
                <NumberInput value={num} onChange={(v) => setNum(v ?? 0)} min={0} max={100} />
                <Slider value={sliderVal} onChange={setSliderVal} min={0} max={100} label="Slider" />
              </Inline>
            </SettingRow>
          </Section>
        </div>

        <Card padding="md">
          <Stack gap={10}>
            <Toolbar
              wrap={false}
              leading={<SearchInput label="Search" placeholder="Filter..." />}
              trailing={
                <>
                  <Combobox
                    label="Combo"
                    value={combo}
                    onValueChange={setCombo}
                    options={[{ value: 'opt1', label: 'Option 1' }, { value: 'opt2', label: 'Option 2' }]}
                  />
                  <ColorPicker label="Accent" value={color} onChange={setColor} />
                </>
              }
            />
            <ActionInput
              placeholder="Paste URL..."
              actionLabel="Install"
              actionTestId="action-input-submit"
              clearOnAction
              onAction={(val) => setActionSubmitted(val)}
            />
            <div data-testid="action-input-out">{actionSubmitted}</div>
            <SelectionBar
              count={selCount}
              total={5}
              onToggleAll={() => setSelCount(selCount === 5 ? 0 : 5)}
              onClear={() => setSelCount(0)}
            >
              <Button size="sm">Export</Button>
            </SelectionBar>
            <ChipInput label="Tags" value={chips} onChange={setChips} />
            <Textarea autoSize placeholder="Notes..." defaultValue="Line 1\\nLine 2" />
          </Stack>
        </Card>

        <div data-testid="wide-container" style={{ width: 760, maxWidth: '100%' }}>
          <MasterDetail
            hasDetail={Boolean(selectedRow)}
            master={
              <div data-testid="md-master">
                <ListItem title="Row 1" selected={selectedRow === 'row1'} onClick={() => setSelectedRow('row1')} />
              </div>
            }
            detail={
              <div data-testid="md-detail">
                <SubpageHeader parent="Library" title="Row 1 Detail" onBack={() => setSelectedRow('')} />
                <EmptyState icon="book" title="No entries" />
              </div>
            }
          />
        </div>

        <div data-testid="narrow-container" style={{ width: 340, maxWidth: '100%' }}>
          <MasterDetail
            hasDetail={true}
            master={<div data-testid="narrow-master">Master</div>}
            detail={<div data-testid="narrow-detail">Detail</div>}
          />
        </div>
      </Stack>

      <Dialog open={dialogOpen} title="Parent Dialog" size="md" onClose={() => setDialogOpen(false)}>
        <Stack gap={12}>
          <Text>Inside parent dialog</Text>
          <Button
            data-testid="open-nested-confirm"
            danger
            onClick={async () => {
              const res = await confirm('Delete this item?', { title: 'Confirm Delete', tone: 'danger' })
              setConfirmOut(res.confirmed ? 'confirmed' : 'cancelled')
            }}
          >
            Trigger Nested Confirm
          </Button>
        </Stack>
      </Dialog>

      <Sheet open={sheetOpen} title="Bottom Sheet" side="bottom" onClose={() => setSheetOpen(false)}>
        <Text>Sheet body</Text>
      </Sheet>
    </div>
  )
}

createRoot(document.getElementById('root')).render(
  <TavernUIProvider>
    <App />
  </TavernUIProvider>
)
`

  const bundle = await build({
    stdin: { contents: harnessSource, resolveDir: ROOT, loader: 'tsx' },
    bundle: true,
    format: 'esm',
    write: false,
  })
  const jsText = bundle.outputFiles[0].text
  const standaloneCss = await readFile(path.join(KIT_DIR, 'dist/tokens/standalone.css'), 'utf8')
  const hostCss = await readFile(path.join(KIT_DIR, 'dist/tokens/dsh-host.css'), 'utf8')
  const kitCss = await readFile(path.join(KIT_DIR, 'dist/index.css'), 'utf8')

  // Desktop DSH sets unlayered curvature on every element and pseudo-element.
  // Regular declarations inside dsh.primitives lose even to a universal selector.
  const desktopCss = `
    :root { --dsw-radius-xs: 4px; --dsw-radius-sm: 8px; --dsw-radius-md: 12px; --dsw-radius-lg: 16px; --dsw-radius-xl: 20px; }
    *, *::before, *::after { corner-shape: superellipse(1.5); }
    @layer dsh.tokens { ${hostCss} }
    @layer dsh.primitives { ${kitCss} }
  `
  const html = (mode) => `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <style>${mode === 'host' ? desktopCss : standaloneCss + '\n' + kitCss}</style>
</head>
<body style="margin:0;background:var(--dsh-ui-bg)">
  <div id="root"></div>
  <script type="module" src="/app.js"></script>
</body>
</html>`

  const server = http.createServer((req, res) => {
    if (req.url === '/app.js') {
      res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' })
      res.end(jsText)
    } else if (req.url === '/host') {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
      res.end(html('host'))
    } else {
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' })
      res.end(html('standalone'))
    }
  })

  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const port = server.address().port
  const browser = await chromium.launch()

  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } })
    const errors = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })

    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' })
    await page.waitForSelector('text=Tavern UI v0.2 Test')

    // Test Toast
    await page.click('[data-testid="trigger-toast"]')
    await page.waitForSelector('text=Saved!')

    // Test Nested Dialog + ConfirmDialog Escape stacking!
    await page.click('[data-testid="open-dialog"]')
    await page.waitForSelector('text=Inside parent dialog')
    await page.click('[data-testid="open-nested-confirm"]')
    await page.waitForSelector('text=Confirm Delete')
    await page.keyboard.press('Escape')
    await page.waitForTimeout(220)
    // Confirm closed, Parent Dialog MUST STILL BE OPEN!
    assert.equal(await page.locator('text=Confirm Delete').count(), 0, 'Nested confirm must close on first Escape')
    assert.equal(await page.locator('text=Inside parent dialog').count(), 1, 'Parent dialog must stay open after nested confirm Escape')
    assert.equal(await page.textContent('[data-testid="confirm-out"]'), 'cancelled')
    // Second Escape closes parent dialog
    await page.keyboard.press('Escape')
    await page.waitForTimeout(220)
    assert.equal(await page.locator('text=Inside parent dialog').count(), 0, 'Parent dialog must close on second Escape')

    // Test SearchInput directly inside vertical Stack stays single-line (<= 44px, not stretched to 140px)
    const searchBox = await page.locator('[data-testid="stack-search"]').evaluate((el) => {
      const wrap = el.closest('[class*="inputWrap"]')
      return wrap ? wrap.getBoundingClientRect().height : 0
    })
    assert.ok(searchBox > 0 && searchBox <= 44, `SearchInput inside Stack must stay single-line (got ${searchBox}px)`)

    // Test Segmented fits content inside Stack (does not stretch to full 1248px width with trailing blank track)
    const segBox = await page.getByRole('radiogroup').first().boundingBox()
    assert.ok(segBox && segBox.width < 320, `Default Segmented must hug its options inside Stack (got ${segBox?.width}px)`)

    // Test compact Input inside horizontal SettingRow stays on one row in a 340px narrow panel
    const compactInput = page.locator('[data-testid="compact-setting-input"]')
    await compactInput.evaluate(el => {
      el.closest('[class*="groupSettings"]').style.maxWidth = '292px'
    })
    const rowBox = await page.locator('[data-testid="compact-setting-input"]').evaluate((input) => {
      const row = input.closest('[class*="settingRow"]')
      const title = row?.querySelector('[class*="settingTitle"]')
      if (!row || !title) return null
      const tr = title.getBoundingClientRect()
      const ir = input.getBoundingClientRect()
      return { titleTop: tr.top, inputTop: ir.top, titleRight: tr.right, inputLeft: ir.left }
    })
    assert.ok(rowBox, 'Compact SettingRow layout info must exist')
    assert.ok(Math.abs(rowBox.titleTop - rowBox.inputTop) < 12, `Horizontal SettingRow compact input must stay on same row (titleTop=${rowBox.titleTop}, inputTop=${rowBox.inputTop})`)
    assert.ok(rowBox.inputLeft >= rowBox.titleRight, 'Compact input must sit to the right of its label')

    // Test ActionInput submit + clearOnAction
    await page.fill('input[placeholder="Paste URL..."]', 'https://example.com/plugin')
    await page.click('[data-testid="action-input-submit"]')
    assert.equal(await page.textContent('[data-testid="action-input-out"]'), 'https://example.com/plugin')

    // Test SelectionBar toggle all
    await page.click('text=全选')
    await page.waitForSelector('text=已选 5 / 5 项')

    // Test Select dropdown
    await page.click('[data-testid="main-select"]')
    await page.waitForSelector('text=Beta Option')
    await page.click('text=Beta Option')
    await page.waitForTimeout(80)
    assert.ok((await page.textContent('[data-testid="main-select"]'))?.includes('Beta Option'))

    // Test MasterDetail @container: wide shows both master & detail; narrow hides master when detail active
    assert.equal(await page.locator('[data-testid="md-master"]').isVisible(), true)
    assert.equal(await page.locator('[data-testid="md-detail"]').isVisible(), true)
    assert.equal(await page.locator('[data-testid="narrow-master"]').isVisible(), false, 'MasterDetail must hide master in narrow 340px container when detail is open')
    assert.equal(await page.locator('[data-testid="narrow-detail"]').isVisible(), true)

    // Test Host Token Adapter dynamically follows --dsw-alias-bg-base
    await page.goto(`http://127.0.0.1:${port}/host`, { waitUntil: 'networkidle' })
    await page.evaluate(() => {
      document.documentElement.style.setProperty('--dsw-alias-bg-base', 'rgb(18, 34, 56)')
    })
    const hostBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    assert.equal(hostBg, 'rgb(18, 34, 56)', 'dsh-host.css must dynamically follow --dsw-alias-bg-base')

    for (const rgb of [[252, 253, 254], [48, 49, 54]]) {
      const pixel = await page.evaluate(channels => {
        const root = document.documentElement
        root.style.setProperty('--dsw-menu-surface-fill', 'rgba(' + channels.join(',') + ',0.64)')
        const probe = document.createElement('div')
        probe.style.backgroundColor = 'var(--dsh-ui-surface-popover)'
        document.body.append(probe)
        const ctx = document.createElement('canvas').getContext('2d')
        ctx.fillStyle = getComputedStyle(probe).backgroundColor
        ctx.fillRect(0, 0, 1, 1)
        probe.remove()
        root.style.removeProperty('--dsw-menu-surface-fill')
        return Array.from(ctx.getImageData(0, 0, 1, 1).data)
      }, rgb)
      assert.deepEqual(pixel, [...rgb, 255], 'menu surfaces retain the host tint at full opacity')
    }

    const radii = await page.evaluate(() => {
      const style = getComputedStyle(document.body)
      return ['xs', 'sm', 'md', 'lg', 'xl', 'pill'].map(size => style.getPropertyValue('--dsh-ui-radius-' + size).trim())
    })
    assert.deepEqual(radii, ['4px', '6px', '8px', '12px', '14px', '9999px'], 'Host radius names use a different scale')
    const corners = await page.getByRole('switch', { name: 'Enable Feature' }).evaluate((el) => [
      getComputedStyle(document.body).cornerShape,
      getComputedStyle(el).cornerShape,
      getComputedStyle(el, '::after').cornerShape,
    ])
    assert.deepEqual(corners, ['superellipse(1.5)', 'round', 'round'], 'Desktop switch must keep a capsule track and circular thumb')

    // Test Phone viewport (390x844): zero horizontal overflow + Select opens as Bottom Sheet!
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle' })
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    assert.ok(overflow <= 1, `Phone viewport must have zero horizontal overflow (got ${overflow}px)`)

    await page.click('[data-testid="main-select"]')
    await page.waitForSelector('text=Beta Option')
    await page.keyboard.press('Escape')
    // Sheet must stay mounted briefly in closing state for exit animation, then unmount cleanly
    assert.equal(await page.locator('[role="dialog"][data-state="closing"]').count(), 1, 'Mobile Select sheet must play closing animation before unmounting')
    await page.waitForTimeout(260)
    assert.equal(await page.locator('[role="dialog"]').count(), 0, 'Mobile Select sheet must unmount after closing animation')

    assert.deepEqual(errors, [], `Expected zero browser errors, got: ${errors.join('; ')}`)
    console.log('✓ Browser Playwright regression passed (Desktop 1280x800 + Phone 390x844 + Nested Esc + @container + Host Token Adapter)')
  } finally {
    await browser.close()
    server.close()
  }
}

await runStaticAudit()
await runBrowserAudit()
