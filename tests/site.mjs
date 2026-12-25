import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { readFile, readdir } from 'node:fs/promises'
import { resolve, extname, sep } from 'node:path'
import { chromium } from 'playwright'
const root = resolve('dist')
const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost')
  let file = resolve(root, '.' + decodeURIComponent(url.pathname))
  if (!extname(file)) file = resolve(file, 'index.html')
  try {
    if (!file.startsWith(root + sep)) throw Error()
    const data = await readFile(file)
    res.setHeader(
      'Content-Type',
      { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' }[
        extname(file)
      ] || 'application/octet-stream',
    )
    res.end(data)
  } catch {
    res.writeHead(404).end()
  }
})
const browser = await chromium.launch()
try {
  await new Promise((r) => server.listen(0, '127.0.0.1', r))
  const page = await browser.newPage({ permissions: ['clipboard-read', 'clipboard-write'] })
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  async function visit(path) {
    await page.goto('http://127.0.0.1:' + server.address().port + '/' + path + '/', {
      waitUntil: 'domcontentloaded',
    })
    await page.locator('h1').first().waitFor()
  }
  const phone = page.frameLocator('.phone-rail iframe').first()
  // Hold each lazy chunk until its fallback has been measured.
  const bounds = (el) => {
    const { x, y, width } = el.getBoundingClientRect()
    return [x, y, width]
  }
  const stages = [
    ['**/*layouts__DemoLayout.*.async.js', '#root > .route-placeholder'],
    ['**/*pages__Demo__index.*.async.js', '.tavern-demo > .route-placeholder'],
  ]
  const releases = stages.map(([pattern]) => {
    let release
    const gate = new Promise((resolve) => {
      release = resolve
    })
    return { pattern, gate, release }
  })
  for (const { pattern, gate } of releases) {
    await page.route(pattern, async (route) => {
      if (route.request().frame() !== page.mainFrame()) await gate
      await route.continue()
    })
  }
  try {
    await visit('components/input')
    for (const [index, [, selector]] of stages.entries()) {
      const box = await phone.locator(selector).evaluate((el) => {
        const { x, y } = el.firstElementChild.getBoundingClientRect()
        return [x, y, el.lastElementChild.getBoundingClientRect().width]
      })
      assert.deepEqual(box, [20, 16, 362])
      releases[index].release()
    }
  } finally {
    for (const { pattern, release } of releases) {
      release()
      await page.unroute(pattern)
    }
  }
  const desktopName = page.getByRole('textbox', { name: '玩家称呼' })
  const mobileName = phone.getByRole('textbox', { name: '玩家称呼' })
  await desktopName.fill('桌面')
  await mobileName.fill('手机')
  assert.deepEqual(await phone.locator('.tavern-demo > :first-child').evaluate(bounds), [20, 16, 362])
  await phone.getByText(/手机，还赶得上/).waitFor()
  assert.equal(await desktopName.inputValue(), '桌面')
  assert.equal(await mobileName.evaluate((el) => el.ownerDocument.defaultView.innerWidth), 402)
  assert.deepEqual(
    await page
      .locator('.phone-status,.phone-title,.phone-bottom')
      .evaluateAll((nodes) => nodes.map((n) => n.offsetHeight)),
    [62, 45, 34],
  )
  assert.equal(await phone.locator('.tavern-demo').evaluate((el) => getComputedStyle(el).paddingLeft), '20px')
  await page.getByRole('button', { name: '重新加载手机示例' }).click()
  await phone.getByText(/阿舟，还赶得上/).waitFor()
  await page.getByRole('button', { name: '收起手机预览' }).click()
  assert.equal(await page.locator('.phone-rail').count(), 0)
  assert.equal(await desktopName.inputValue(), '桌面')
  await page.getByRole('button', { name: '手机预览', exact: true }).click()
  await mobileName.waitFor()
  // Sample every painted frame during a client-side route transition.
  await page.evaluate(() => {
    window.positions = new Set()
    const sample = () => {
      const positions = [
        'body',
        '.dumi-default-content',
        '.phone-shell',
        '.dumi-default-sidebar a[href="/components/select"]',
      ].map((selector) => {
        const rect = document.querySelector(selector)?.getBoundingClientRect()
        return rect && [rect.x, rect.width, rect.y]
      })
      window.positions.add(JSON.stringify(positions))
      window.sampleId = requestAnimationFrame(sample)
    }
    sample()
  })
  await page.locator('.dumi-default-sidebar a[href="/components/button"]').click()
  await phone.getByRole('button', { name: '开始游戏' }).waitFor()
  const positions = await page.evaluate(() => {
    cancelAnimationFrame(window.sampleId)
    return [...window.positions]
  })
  assert.equal(positions.length, 1, positions.join('\n'))
  const jump = page.getByRole('button', { name: '跳转到本页小节' })
  await jump.press('ArrowDown')
  await page.getByRole('menuitem', { name: '提交反馈' }).waitFor()
  await page.keyboard.press('Escape')
  await page.getByRole('menu').waitFor({ state: 'hidden' })
  assert(await jump.evaluate((el) => el === document.activeElement))
  await jump.click()
  await page.getByRole('menuitem', { name: '尺寸与图标' }).click()
  await page.waitForURL((url) => decodeURIComponent(url.hash) === '#尺寸与图标')
  const phoneSave = page.frameLocator('.phone-rail iframe').nth(2)
  await phoneSave.getByRole('button', { name: '保存', exact: true }).click()
  await phoneSave.getByText('已保存').waitFor()
  await page.setViewportSize({ width: 390, height: 844 })
  await page.getByRole('button', { name: '手机预览', exact: true }).click()
  await page.frameLocator('.phone-rail iframe').nth(2).getByRole('button', { name: '保存', exact: true }).waitFor()
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await page.setViewportSize({ width: 1280, height: 844 })
  const files = await readdir('docs/components')
  assert.equal(files.length, 81)
  for (const file of files) {
    await visit('components/' + file.slice(0, -3))
    await page.locator('.dumi-default-previewer, .tavern-icons').first().waitFor()
    await page.locator('.phone-rail iframe').first().waitFor()
    assert.deepEqual(errors, [], file)
  }
  assert.deepEqual(await page.locator('.dumi-default-sidebar-group > dt').allTextContents(), [
    '设计规范',
    '按钮与图标',
    '表单输入',
    '菜单与浮层',
    '布局与分组',
    '信息展示',
    '状态反馈',
  ])
  await page.goto('http://127.0.0.1:' + server.address().port)
  const home = page.locator('.tavern-home')
  await home.getByRole('button', { name: /人物卡 · 林舟/ }).click()
  await page.getByRole('menuitem', { name: /许遥/ }).click()
  await home.getByText('旅行').waitFor()
  await home.getByRole('switch').click()
  assert.equal(await home.locator('.tags').count(), 0)
  await visit('components/checkbox')
  const all = page.getByRole('checkbox', { name: /全选/ })
  assert(await all.evaluate((el) => el.indeterminate))
  await all.click()
  assert.equal(await page.getByRole('checkbox', { checked: true }).count(), 4)
  await visit('components/textarea')
  const body = page.getByRole('textbox', { name: '世界书内容' })
  await body.fill('  ')
  assert.equal(await body.getAttribute('aria-invalid'), 'true')
  await body.fill('夜航')
  assert.equal(await body.getAttribute('aria-invalid'), 'false')
  await visit('components/listitem')
  await page.getByRole('button', { name: /雪山电台/ }).click()
  assert.equal(await page.getByRole('button', { name: /夜航来信/ }).getAttribute('aria-pressed'), 'false')
  assert(await page.getByRole('button', { name: /雨巷书店/ }).isDisabled())
  await visit('components/popover')
  const filter = page.getByRole('button', { name: '筛选', exact: true })
  await filter.press('Enter')
  await page.locator('[popover] input:focus').waitFor()
  await page.keyboard.press('Escape')
  await page.getByRole('dialog', { name: '筛选' }).waitFor({ state: 'hidden' })
  assert(await filter.evaluate((el) => document.activeElement === el))
  const controlledTrigger = page.getByRole('button', { name: '快捷操作', exact: true })
  await controlledTrigger.click()
  const controlledDialog = page.getByRole('dialog', { name: '快捷操作' })
  await controlledDialog.waitFor()
  assert.equal(await controlledTrigger.getAttribute('data-open'), 'true')
  await controlledDialog.getByRole('button', { name: '确认并关闭' }).click()
  await controlledDialog.waitFor({ state: 'hidden' })
  assert.equal(await controlledTrigger.getAttribute('aria-expanded'), 'false')
  await page.getByText('已应用', { exact: true }).waitFor()
  await visit('components/shortcutkeys')
  const ferry = page.getByRole('button', { name: /客轮守则/ })
  await ferry.press('Alt+ArrowUp')
  assert.match(await page.locator('.dumi-default-previewer-demo button').first().innerText(), /客轮守则/)
  await visit('components/dropdown')
  const dropdown = page.getByRole('button', { name: /工具 ·/ })
  await dropdown.click()
  await page.getByRole('menuitem', { name: '人物卡' }).click()
  await page.getByRole('button', { name: '工具 · 2' }).waitFor()
  await page.getByRole('menuitem', { name: '世界书' }).click()
  await page.keyboard.press('Escape')
  await page.getByRole('menu').waitFor({ state: 'hidden' })
  assert.equal(await dropdown.getAttribute('aria-expanded'), 'false')
  await visit('components/switch')
  const auto = page.getByRole('switch', { name: '自动整理' })
  assert(await auto.isDisabled())
  await page.getByRole('switch', { name: '启用记忆' }).click()
  assert(await auto.isEnabled())
  await visit('components/toast')
  await page.getByRole('button', { name: '保存设置' }).click()
  const toast = page.getByText('设置已保存', { exact: true })
  await toast.waitFor()
  await toast.waitFor({ state: 'detached' })
  await visit('components/card')
  await page.getByRole('article', { name: '角色摘要' }).waitFor()
  await visit('components/button')
  const action = page.getByRole('button', { name: '开始游戏' })
  assert.equal(await action.evaluate((el) => getComputedStyle(el).height), '36px')
  await page.getByRole('button', { name: '保存', exact: true }).click()
  await page.getByText('已保存', { exact: true }).first().waitFor()
  await visit('components/select')
  const select = page.getByRole('button', { name: '推理强度 · 模型默认' })
  await select.click()
  await page.getByRole('menuitem', { name: '高' }).waitFor()
  await page.keyboard.press('Escape')
  await page.getByRole('menu').waitFor({ state: 'hidden' })
  assert.equal(await select.evaluate((el) => el === document.activeElement), true)
  await select.click()
  await page.getByRole('menuitem', { name: '高' }).click()
  await page.getByRole('button', { name: '推理强度 · 高' }).waitFor()
  const count = page.getByRole('button', { name: '候选项数量 · 4' })
  await count.press('ArrowDown')
  await page.getByRole('menuitem', { name: '6' }).click()
  const formCount = () =>
    page.locator('form:has(input[name=count])').evaluate((form) => new FormData(form).get('count'))
  assert.equal(await formCount(), '6')
  await page.getByRole('button', { name: '重置表单' }).click()
  await count.waitFor()
  assert.equal(await formCount(), '4')
  assert(await page.getByRole('button', { name: /暂无可用模型/ }).isDisabled())
  await visit('components/icon')
  await page.locator('.icons button').first().waitFor()
  assert((await page.locator('.icons button').count()) > 200)
  const iconsSearch = page.getByRole('searchbox', { name: '搜索图标' })
  await iconsSearch.fill('编辑 描边')
  assert((await page.locator('.icons button').count()) >= 2)
  await iconsSearch.fill('编辑')
  await page.getByRole('button', { name: 'edit', exact: true }).click()
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /name="edit"/)
  await page.getByRole('searchbox', { name: '搜索图标' }).fill('none-404')
  await page.getByRole('button', { name: '清空搜索' }).click()
  assert((await page.locator('.icons button').count()) > 200)
  const frame = page.frameLocator('iframe').first()
  await visit('components/slider')
  const volumeSlider = page.getByRole('slider', { name: '背景音乐音量' })
  await volumeSlider.focus()
  await volumeSlider.press('ArrowRight')
  assert.equal(await volumeSlider.getAttribute('aria-valuenow'), '75')
  await visit('components/numberinput')
  await page.getByRole('button', { name: '增加插入深度' }).click()
  assert.equal(await page.getByRole('textbox', { name: '插入深度' }).inputValue(), '5')
  await visit('components/chipinput')
  const chipBox = page.getByRole('combobox', { name: '触发关键词' })
  await chipBox.fill('潮汐')
  await chipBox.press('Enter')
  await page.getByText('潮汐表').first().waitFor()
  await visit('components/combobox')
  await page.getByRole('button', { name: '后台精修模型 · DeepSeek Chat' }).click()
  await page.getByRole('searchbox', { name: '搜索模型或供应商…' }).fill('Reasoner')
  await page.getByRole('option', { name: /DeepSeek Reasoner/ }).click()
  await page.getByRole('button', { name: '后台精修模型 · DeepSeek Reasoner' }).waitFor()
  await visit('components/inlineadd')
  await page.getByRole('button', { name: '新建分组' }).click()
  const addInput = page.getByRole('textbox', { name: '新建分组' })
  await addInput.fill('雨夜码头')
  await addInput.press('Enter')
  await page.getByText('雨夜码头', { exact: true }).waitFor()
  await visit('components/contextmenu')
  await page.getByRole('button', { name: /林舟 · 渡口守灯人/ }).click({ button: 'right' })
  await page.getByRole('menuitem', { name: /复制副本/ }).click()
  await page.getByText('已复制「林舟 · 渡口守灯人」').waitFor()
  await visit('components/helptip')
  await page.getByRole('button', { name: '开启剧情阻尼说明' }).click()
  await page.getByText(/每 6 轮在后台温和校准/).first().waitFor()
  await visit('components/listreorder')
  const secondRow = page.getByRole('button', { name: /2\. 灯塔守则/ })
  await secondRow.focus()
  await secondRow.press('Alt+ArrowUp')
  await page.getByRole('button', { name: /1\. 灯塔守则/ }).waitFor()
  await visit('components/field')
  await page.getByRole('button', { name: '校验表单' }).click()
  await page.getByText('请填写一句开场简介').waitFor()
  await page.getByRole('button', { name: '校验复合配置' }).click()
  const fieldSelect = page.getByRole('button', { name: '目标模型' })
  assert.equal(await fieldSelect.getAttribute('aria-invalid'), 'true')
  const selectDescribedBy = await fieldSelect.getAttribute('aria-describedby')
  assert(selectDescribedBy && selectDescribedBy.length > 0)
  const fieldErrText = await page.evaluate(
    (ids) => ids.split(/\s+/).map((id) => document.getElementById(id)?.textContent ?? '').join(' '),
    selectDescribedBy,
  )
  assert.match(fieldErrText, /请选择一个模型后再继续/)
  await visit('components/avatar')
  await page.getByRole('img', { name: '林舟' }).waitFor()
  await visit('components/confirmdialog')
  const nestedIframeEl = page.locator('.dumi-default-previewer iframe').first()
  await nestedIframeEl.scrollIntoViewIfNeeded()
  const nestedFrame = page.frameLocator('.dumi-default-previewer iframe').first()
  await nestedFrame.getByRole('button', { name: '打开嵌套浮层弹窗' }).click()
  await nestedFrame.getByRole('dialog', { name: '快速切换预设' }).waitFor()
  await nestedFrame.getByRole('button', { name: '目标预设 · 灯塔慢叙事预设' }).click()
  await nestedFrame.getByRole('listbox', { name: '目标预设' }).waitFor()
  await page.keyboard.press('Escape')
  await nestedFrame.getByRole('listbox', { name: '目标预设' }).waitFor({ state: 'hidden' })
  await nestedFrame.getByRole('dialog', { name: '快速切换预设' }).waitFor()
  await page.keyboard.press('Escape')
  await nestedFrame.getByRole('dialog', { name: '快速切换预设' }).waitFor({ state: 'hidden' })
  await visit('components/errorboundary')
  await page.getByRole('button', { name: '触发崩溃' }).click()
  await page.getByText('素材包详情暂时无法显示').waitFor()
  await page.getByRole('button', { name: '重试' }).click()
  await page.getByText(/面板渲染正常/).waitFor()
  await visit('components/dialog')
  const theme = page.locator('.dumi-default-color-switch select')
  await theme.selectOption('dark')
  await page.locator('body[data-ds-dark-theme]').waitFor()
  await frame.locator('body[data-ds-dark-theme]').waitFor()
  await theme.selectOption('light')
  await frame.locator('body:not([data-ds-dark-theme])').waitFor()
  await frame.getByText('修改称呼').click()
  await frame.locator('input:focus').waitFor()
  await frame.getByRole('textbox').fill('不保存')
  await page.keyboard.press('Escape')
  await frame.getByRole('dialog').waitFor({ state: 'hidden' })
  await frame.getByText('林舟', { exact: true }).waitFor()
  await frame.getByText('修改称呼').click()
  await frame.getByRole('textbox').fill('小舟')
  await frame.getByText('确认', { exact: true }).click()
  await frame.getByText(/小舟/).waitFor()
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    await visit('examples/session')
    // The portaled menu is positioned inside the demo's own viewport.
    await page.locator('iframe').first().scrollIntoViewIfNeeded()
    await frame.getByRole('button', { name: '模板' }).click()
    await frame.getByRole('menuitem', { name: '恢复默认模板' }).click()
    await frame.getByRole('button', { name: '本局预设 · 灯塔慢叙事预设' }).waitFor()
    const strength = frame.getByRole('button', { name: /后台推理强度/ })
    await strength.click()
    await frame.getByRole('menuitem', { name: /高/ }).click()
    await frame.getByRole('button', { name: '后台推理强度 · 高' }).waitFor()
    assert.equal(await frame.locator('select').count(), 0)
    await frame.getByRole('button', { name: /前台工具/ }).first().click()
    await frame.getByRole('switch', { name: '世界书检索' }).waitFor()
    await visit('examples/cards')
    await page.locator('iframe').first().scrollIntoViewIfNeeded()
    if (width === 1280) {
      await phone.locator('.cover').first().waitFor()
      const columns = (target) =>
        target.locator('.cards').evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length)
      assert.equal(await columns(frame), 4)
      assert.equal(await columns(phone), 2)
    }
    await frame.getByRole('button', { name: '筛选', exact: true }).click()
    await frame.getByRole('checkbox', { name: '日常' }).check()
    await page.keyboard.press('Escape')
    assert.equal(await frame.locator('.cover').count(), 4)
    await frame.getByRole('searchbox', { name: '搜索人物卡' }).fill('灯塔')
    assert.equal(await frame.locator('.cover').count(), 1)
    await frame.locator('.cover').first().click()
    await frame.getByRole('button', { name: '开始游玩' }).waitFor()
    await visit('examples/book')
    const content = frame.getByRole('textbox', { name: '内容' })
    await content.fill('新的世界书正文')
    await content.blur()
    await frame.getByText('已保存到本次预览', { exact: true }).waitFor()
    await visit('examples/assets')
    await frame.getByRole('tab', { name: /背景/ }).click()
    await frame.getByText('石板路与防波堤码头').first().waitFor()
    await frame.getByRole('button', { name: '获取素材包' }).click()
    await frame.getByText('官方精选 · 海边小镇与雨夜素材包').waitFor()
    await page.keyboard.press('Escape')
    await visit('examples/dialogue')
    await frame.getByRole('tab', { name: '精修' }).click()
    await frame.getByText(/自动精修 · 第 2 轮/).waitFor()
    await frame.getByRole('tab', { name: '完整上下文' }).click()
    await frame.getByText(/lighthouse-rainy-letter-02/).waitFor()
  }
  assert.deepEqual(errors, [])
  console.log('81 component & spec docs, new primitives, nested Esc, button size, select menus, icon clipboard, dialog and 5 page demos passed')
} finally {
  await browser.close()
  server.close()
}
