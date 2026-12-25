import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { cp, mkdir, mkdtemp, readFile, realpath, rm, stat, writeFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { extname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build as esbuild } from 'esbuild'
import { chromium } from 'playwright'

const __dirname = resolve(fileURLToPath(new URL('.', import.meta.url)))
const REPO_ROOT = resolve(__dirname, '..')
const KIT_DIR = join(REPO_ROOT, 'kit')
const FIXTURE_DIR = join(__dirname, 'fixtures', 'consumer')
const TSC_BIN = join(REPO_ROOT, 'node_modules', '.bin', 'tsc')

const MATRIX = [
  {
    id: 'react18',
    label: 'React 18.2 + @types/react 18.2',
    expectedReactPrefix: '18.2.',
    dependencies: { react: '18.2.0', 'react-dom': '18.2.0' },
    devDependencies: { '@types/react': '18.2.79', '@types/react-dom': '18.2.25' },
  },
  {
    id: 'react19',
    label: 'React 19 + @types/react 19',
    expectedReactPrefix: '19.',
    dependencies: { react: '19.2.0', 'react-dom': '19.2.0' },
    devDependencies: { '@types/react': '19.3.4', '@types/react-dom': '19.3.0' },
  },
]

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
}

async function ensureKitBuilt() {
  for (const rel of ['index.js', 'index.d.ts', 'index.css', 'tokens.css']) {
    const target = join(KIT_DIR, 'dist', rel)
    try {
      await stat(target)
    } catch {
      throw new Error(`Missing ${relative(REPO_ROOT, target)}. Run "npm run kit" first.`)
    }
  }
}

function packKit(destDir) {
  const stdout = execFileSync('npm', ['pack', '--json', '--pack-destination', destDir], {
    cwd: KIT_DIR,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  const parsed = JSON.parse(stdout)
  const entry = Array.isArray(parsed) ? parsed[0] : parsed
  assert(entry?.filename, 'npm pack did not return a tarball filename')
  return { filename: entry.filename, path: join(destDir, entry.filename), size: entry.size }
}

async function readVersions(consumerDir) {
  const versions = {}
  for (const name of ['@dsh-tavern/ui', 'react', 'react-dom', '@types/react', '@types/react-dom']) {
    const pkg = JSON.parse(
      await readFile(join(consumerDir, 'node_modules', ...name.split('/'), 'package.json'), 'utf8'),
    )
    versions[name] = pkg.version
  }
  return versions
}

function runStrictBundlerTsc(consumerDir, repoRealRoot) {
  let stdout = ''
  try {
    stdout = execFileSync(
      TSC_BIN,
      ['-p', join(consumerDir, 'tsconfig.json'), '--pretty', 'false', '--listFiles'],
      { cwd: consumerDir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
    )
  } catch (error) {
    const output = `${error.stdout ?? ''}\n${error.stderr ?? ''}`.trim()
    throw new Error(`tsc strict bundler check failed (exit ${error.status ?? 1}):\n${output}`)
  }

  const files = stdout
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith('/') || /^[A-Za-z]:\\/.test(line))
    .map((file) => resolve(file))

  const leaked = files.filter((file) => {
    if (!file.startsWith(repoRealRoot + sep)) return false
    const rel = relative(repoRealRoot, file).replaceAll('\\', '/')
    return !rel.startsWith('node_modules/typescript/lib/')
  })
  assert.deepEqual(leaked, [], `tsc leaked repo files: ${leaked.join(', ')}`)

  const consumerModules = join(consumerDir, 'node_modules') + sep
  assert(
    files.some((file) => file.startsWith(join(consumerModules, '@types', 'react') + sep)),
    'tsc did not resolve @types/react from isolated consumer node_modules',
  )
  assert(
    files.some((file) => file.startsWith(join(consumerModules, '@dsh-tavern', 'ui') + sep)),
    'tsc did not resolve @dsh-tavern/ui from isolated consumer node_modules',
  )

  return files.length
}

async function bundleConsumer(consumerDir, repoRealRoot) {
  const outDir = join(consumerDir, 'public')
  await mkdir(outDir, { recursive: true })
  await cp(join(consumerDir, 'index.html'), join(outDir, 'index.html'))

  const result = await esbuild({
    absWorkingDir: consumerDir,
    entryPoints: [join(consumerDir, 'src', 'main.tsx')],
    outfile: join(outDir, 'app.js'),
    bundle: true,
    format: 'esm',
    jsx: 'automatic',
    platform: 'browser',
    target: 'es2022',
    nodePaths: [join(consumerDir, 'node_modules')],
    metafile: true,
  })

  const inputs = Object.keys(result.metafile.inputs).map((p) => resolve(consumerDir, p))
  const leaked = inputs.filter((p) => p.startsWith(repoRealRoot + sep))
  assert.deepEqual(leaked, [], `esbuild leaked repo files: ${leaked.join(', ')}`)
  assert(
    inputs.some((p) => p.startsWith(join(consumerDir, 'node_modules', 'react') + sep)),
    'esbuild did not resolve react from isolated consumer node_modules',
  )
  assert(
    inputs.some((p) => p.startsWith(join(consumerDir, 'node_modules', '@dsh-tavern', 'ui') + sep)),
    'esbuild did not resolve @dsh-tavern/ui from isolated consumer node_modules',
  )
  return { outDir, inputCount: inputs.length }
}

async function serveDir(rootDir) {
  const server = createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://127.0.0.1').pathname)
      const filePath = resolve(rootDir, '.' + (pathname === '/' ? '/index.html' : pathname))
      if (!filePath.startsWith(rootDir + sep)) {
        res.writeHead(403).end()
        return
      }
      const data = await readFile(filePath)
      res.setHeader('Content-Type', MIME_TYPES[extname(filePath)] || 'application/octet-stream')
      res.end(data)
    } catch {
      res.writeHead(404).end()
    }
  })

  await new Promise((done) => server.listen(0, '127.0.0.1', done))
  const addr = server.address()
  assert(addr && typeof addr === 'object', 'Failed to bind static server')
  return { server, url: `http://127.0.0.1:${addr.port}/` }
}

async function runBrowserKeyboardCheck(browser, outDir, expectedReactPrefix) {
  const { server, url } = await serveDir(outDir)
  const context = await browser.newContext({ viewport: { width: 1024, height: 768 } })
  const page = await context.newPage()
  page.setDefaultTimeout(5000)

  const errors = []
  page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`))
  page.on('console', (msg) => {
    if (msg.type() === 'error') errors.push(`console.error: ${msg.text()}`)
  })

  try {
    await page.goto(url, { waitUntil: 'domcontentloaded' })
    await page.getByRole('heading', { name: '@dsh-tavern/ui Consumer Matrix' }).waitFor()

    const runtimeReact = await page.locator('[data-testid="react-version"]').textContent()
    const windowReact = await page.evaluate(() => window.__CONSUMER_REACT_VERSION__)
    assert(
      runtimeReact?.startsWith(expectedReactPrefix),
      `Expected React ${expectedReactPrefix}x in DOM, got ${runtimeReact}`,
    )
    assert.equal(windowReact, runtimeReact)

    const tokenVal = await page.evaluate(() => {
      const rootVal = getComputedStyle(document.documentElement)
        .getPropertyValue('--dsw-alias-label-primary')
        .trim()
      return (
        rootVal ||
        getComputedStyle(document.body).getPropertyValue('--dsw-alias-label-primary').trim()
      )
    })
    assert(tokenVal.length > 0, 'Expected --dsw-alias-label-primary CSS token to be defined')

    const summary = page.locator('[data-testid="state-summary"]')
    assert.equal(await summary.textContent(), 'auto:off|effort:balanced|temp:70|resets:0')

    // SettingRow + Switch (Space)
    const switchControl = page.getByRole('switch', { name: 'Auto compress' })
    await switchControl.focus()
    await page.keyboard.press('Space')
    assert.equal(await switchControl.getAttribute('aria-checked'), 'true')
    assert.equal(await summary.textContent(), 'auto:on|effort:balanced|temp:70|resets:0')

    // SettingRow + Select (ArrowDown -> Escape returns focus -> ArrowDown/Enter selects High)
    const selectTrigger = page.getByRole('button', { name: 'Reasoning effort · Balanced' })
    await selectTrigger.focus()
    await page.keyboard.press('ArrowDown')
    const menu = page.getByRole('menu')
    await menu.waitFor()
    await page.keyboard.press('Escape')
    await menu.waitFor({ state: 'hidden' })
    assert.equal(
      await selectTrigger.evaluate((el) => document.activeElement === el),
      true,
      'Escape should return focus to Select trigger',
    )

    await page.keyboard.press('ArrowDown')
    await menu.waitFor()
    let selectedHigh = false
    for (let i = 0; i < 5; i += 1) {
      if ((await page.evaluate(() => document.activeElement?.textContent?.trim() ?? '')) === 'High') {
        await page.keyboard.press('Enter')
        selectedHigh = true
        break
      }
      await page.keyboard.press('ArrowDown')
    }
    assert(selectedHigh, 'Keyboard navigation in Select menu did not reach "High"')
    await page.getByRole('button', { name: 'Reasoning effort · High' }).waitFor()
    assert.equal(await summary.textContent(), 'auto:on|effort:high|temp:70|resets:0')

    // SettingRow + Slider (ArrowRight)
    const slider = page.getByRole('slider', { name: 'Temperature' })
    await slider.focus()
    await page.keyboard.press('ArrowRight')
    assert.equal(await slider.getAttribute('aria-valuenow'), '75')
    assert.equal(await summary.textContent(), 'auto:on|effort:high|temp:75|resets:0')

    // Clickable SettingRow (Enter)
    const resetRow = page.getByRole('button', { name: /Reset draft/ })
    await resetRow.focus()
    await page.keyboard.press('Enter')
    assert.equal(await summary.textContent(), 'auto:off|effort:balanced|temp:70|resets:1')

    assert.deepEqual(errors, [], `Browser errors:\n${errors.join('\n')}`)
    return { runtimeReact, tokenVal }
  } finally {
    await context.close()
    await new Promise((done) => server.close(done))
  }
}

async function runTarget(target, tarballPath, tmpRoot, repoRealRoot, browser) {
  const consumerDir = join(tmpRoot, target.id)
  await mkdir(consumerDir, { recursive: true })
  await cp(FIXTURE_DIR, consumerDir, { recursive: true })

  const pkg = {
    name: `dsh-tavern-consumer-${target.id}`,
    private: true,
    type: 'module',
    dependencies: { '@dsh-tavern/ui': `file:${tarballPath}`, ...target.dependencies },
    devDependencies: target.devDependencies,
  }
  await writeFile(join(consumerDir, 'package.json'), JSON.stringify(pkg, null, 2) + '\n')

  execFileSync('npm', ['install', '--no-audit', '--no-fund', '--prefer-offline', '--ignore-scripts'], {
    cwd: consumerDir,
    stdio: ['ignore', 'pipe', 'pipe'],
  })

  const versions = await readVersions(consumerDir)
  assert(
    versions.react.startsWith(target.expectedReactPrefix),
    `Installed react@${versions.react} does not match ${target.expectedReactPrefix}x`,
  )

  const tscFileCount = runStrictBundlerTsc(consumerDir, repoRealRoot)
  const { outDir, inputCount } = await bundleConsumer(consumerDir, repoRealRoot)
  const { runtimeReact, tokenVal } = await runBrowserKeyboardCheck(
    browser,
    outDir,
    target.expectedReactPrefix,
  )

  console.log(
    `PASS [${target.id}] ${target.label}: react@${versions.react}, @types/react@${versions['@types/react']}, tsc=PASS (${tscFileCount} files, skipLibCheck=false), bundle=${inputCount} inputs, browser=PASS (React ${runtimeReact}, token=${tokenVal})`,
  )
}

async function main() {
  await ensureKitBuilt()
  const repoRealRoot = await realpath(REPO_ROOT)
  const tmpRoot = await realpath(await mkdtemp(join(tmpdir(), 'dsh-tavern-consumer-')))
  const browser = await chromium.launch()
  const failures = []

  try {
    const tarball = packKit(tmpRoot)
    console.log(`Packed ${tarball.filename} (${Math.round(tarball.size / 1024)}KB)`)

    for (const target of MATRIX) {
      try {
        await runTarget(target, tarball.path, tmpRoot, repoRealRoot, browser)
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        console.error(`FAIL [${target.id}] ${target.label}:\n${message}`)
        failures.push(target.id)
      }
    }
  } finally {
    await browser.close()
    await rm(tmpRoot, { recursive: true, force: true })
  }

  if (failures.length > 0) {
    process.exitCode = 1
  }
}

await main()
