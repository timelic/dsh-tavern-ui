import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { build } from 'esbuild'
import { chromium } from 'playwright'

const testsDir = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(testsDir, '..')
const kitDistDir = resolve(repoRoot, 'kit/dist')

const SUITES = {
  state: ['./state.mjs', 'testState'],
  field: ['./field.mjs', 'testField'],
  'number-input': ['./number-input.mjs', 'testNumberInput'],
  controls: ['./controls.mjs', 'testControls'],
  locale: ['./locale.mjs', 'testLocale'],
  'form-locale': ['./form-locale.mjs', 'testFormLocale'],
}

function selectSuites(argv) {
  if (argv.length === 0) return Object.keys(SUITES)
  const valid = Object.keys(SUITES).join(', ')
  for (const name of argv) {
    if (!Object.hasOwn(SUITES, name)) {
      throw new Error(`Unknown contract suite "${name}". Valid suites: ${valid}`)
    }
  }
  return [...new Set(argv)]
}

async function requireAsset(name, read = false) {
  const filePath = resolve(kitDistDir, name)
  try {
    return read ? await readFile(filePath, 'utf8') : await access(filePath)
  } catch {
    throw new Error(`Missing built kit asset "${filePath}". Run "npm run kit" first.`)
  }
}

async function bundleHarness() {
  await requireAsset('index.js')
  const cssChunks = [await requireAsset('tokens/standalone.css', true), await requireAsset('index.css', true)]

  const result = await build({
    stdin: {
      contents: `
        import * as React from 'react'
        import { flushSync } from 'react-dom'
        import { createRoot } from 'react-dom/client'
        import * as ui from './kit/dist/index.js'

        let root = null
        function unmount() {
          if (!root) return
          const active = root
          root = null
          flushSync(() => active.unmount())
        }
        function mount(element) {
          const container = document.getElementById('root')
          if (!container) throw new Error('#root container not found')
          unmount()
          if (element == null) return null
          root = createRoot(container)
          flushSync(() => root.render(element))
          return root
        }

        Object.assign(window, { React, ui, mount, unmount })
      `,
      resolveDir: repoRoot,
      sourcefile: 'contracts-harness.js',
      loader: 'js',
    },
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    outfile: 'contracts-harness.js',
    define: { 'process.env.NODE_ENV': '"development"' },
  })

  const jsFile = result.outputFiles.find((f) => f.path.endsWith('.js'))
  assert(jsFile, 'esbuild harness did not emit a JS bundle')
  for (const out of result.outputFiles) {
    if (out.path.endsWith('.css')) cssChunks.push(out.text)
  }
  return { js: jsFile.text, css: cssChunks.join('\n') }
}

async function loadSuite(name) {
  const [file, exportName] = SUITES[name]
  const mod = await import(new URL(file, import.meta.url))
  const run = mod[exportName]
  assert.equal(typeof run, 'function', `Suite "${name}" (${file}) must export ${exportName}(page)`)
  return { name, run }
}

async function createPage(browser, bundle) {
  const page = await browser.newPage()
  page.setDefaultTimeout(5000)
  await page.setContent('<!doctype html><html><head><meta charset="utf-8"></head><body><div id="root"></div></body></html>')
  await page.addStyleTag({ content: bundle.css })
  await page.addScriptTag({ content: bundle.js })
  const ready = await page.evaluate(
    () =>
      typeof window.React?.createElement === 'function' &&
      typeof window.mount === 'function' &&
      typeof window.unmount === 'function' &&
      typeof window.ui === 'object' &&
      window.ui !== null,
  )
  assert(ready, 'Harness globals (React, ui, mount, unmount) were not initialized')
  return page
}

async function main() {
  const selected = selectSuites(process.argv.slice(2))
  const loaded = await Promise.all(selected.map(loadSuite))
  const bundle = await bundleHarness()
  const browser = await chromium.launch()
  try {
    for (const { name, run } of loaded) {
      const page = await createPage(browser, bundle)
      const pageErrors = []
      page.on('pageerror', (err) => pageErrors.push(err.message))
      try {
        await run(page)
        assert.deepEqual(pageErrors, [], `Uncaught pageerror in "${name}": ${pageErrors.join('; ')}`)
        console.log(`contract passed: ${name}`)
      } finally {
        await page.close()
      }
    }
    console.log(`contracts passed (${loaded.map((s) => s.name).join(', ')})`)
  } finally {
    await browser.close()
  }
}

await main()
