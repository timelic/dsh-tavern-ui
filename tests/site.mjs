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
  const files = await readdir('docs/components')
  assert.equal(files.length, 26)
  for (const file of files) {
    await visit('components/' + file.slice(0, -3))
    await page.locator('.dumi-default-previewer, .tavern-icons').first().waitFor()
    assert.deepEqual(errors, [], file)
  }
  await visit('components/button')
  const action = page.getByRole('button', { name: '开始游戏' })
  assert.equal(await action.evaluate((el) => getComputedStyle(el).height), '36px')
  await page.getByRole('button', { name: '保存', exact: true }).click()
  await page.getByText('已保存', { exact: true }).first().waitFor()
  await visit('components/icon')
  await page.locator('.icons button').first().waitFor()
  assert((await page.locator('.icons button').count()) > 200)
  await page.getByRole('searchbox', { name: '搜索图标' }).fill('编辑')
  await page.getByRole('button', { name: 'edit', exact: true }).click()
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /name="edit"/)
  const frame = page.frameLocator('iframe').first()
  await visit('components/dialog')
  await frame.getByText('修改称呼').click()
  await frame.getByRole('textbox').fill('小舟')
  await frame.getByText('确认', { exact: true }).click()
  await frame.getByText(/小舟/).waitFor()
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    await visit('examples/session')
    const player = frame.getByRole('textbox', { name: '玩家称呼' })
    await player.fill('阿舟')
    await player.blur()
    await frame.getByText(/阿舟，还赶得上/).waitFor()
    await visit('examples/cards')
    await frame.getByRole('searchbox', { name: '搜索人物卡' }).fill('林舟')
    assert.equal(await frame.locator('.cover').count(), 1)
    await visit('examples/book')
    await frame.getByRole('textbox', { name: '内容' }).waitFor()
  }
  assert.deepEqual(errors, [])
  console.log('26 components, button size, icon clipboard, dialog and 3 page demos passed')
} finally {
  await browser.close()
  server.close()
}
