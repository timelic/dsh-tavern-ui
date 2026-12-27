// Standalone esbuild tree-shaking & bundle-size regression test for `@dsh-tavern/ui`.
// Verifies modular ESM output + `sideEffects: ["**/*.css"]` via package imports:
// - `Stack` stays tiny and retains zero `@seekbuddy/dsh-ui` upstream widgets
// - `Button` matches direct source without unrelated kit bloat
// - Upstream subpath exports (`Spinner`) do not pull in `@seekbuddy/dsh-ui` root
// - CSS imports (`@dsh-tavern/ui/tokens/standalone.css`, `@dsh-tavern/ui/style.css`) are retained
// - Shared contexts (`Field`, `TavernUIProvider`) remain singletons across modular files

import assert from 'node:assert/strict'
import { access, readdir, readFile, realpath } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { build } from 'esbuild'
import * as React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'

const testsDir = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(testsDir, '..')
const kitDir = resolve(repoRoot, 'kit')
const kitDistDir = resolve(kitDir, 'dist')

for (const rel of ['index.js', 'index.css', 'tokens/standalone.css', 'components/Layout.js', 'components/Button.js']) {
  try {
    await access(resolve(kitDistDir, rel))
  } catch {
    throw new Error(`Missing kit/dist/${rel}. Run "npm run kit" first.`)
  }
}

// 1. Package metadata: sideEffects must preserve CSS while allowing JS tree-shaking.
const kitPkg = JSON.parse(await readFile(resolve(kitDir, 'package.json'), 'utf8'))
assert(Array.isArray(kitPkg.sideEffects), 'kit/package.json must declare a sideEffects array')
assert(
  kitPkg.sideEffects.some((pattern) => pattern.endsWith('.css')),
  `kit/package.json sideEffects must keep CSS files, got ${JSON.stringify(kitPkg.sideEffects)}`,
)
assert(
  !kitPkg.sideEffects.some((pattern) => pattern.endsWith('.js') || pattern.endsWith('.mjs')),
  `kit/package.json sideEffects should not mark JS modules side-effectful: ${JSON.stringify(kitPkg.sideEffects)}`,
)

const EXTERNALS = ['react', 'react-dom', 'react/jsx-runtime']

async function bundleSnippet(contents, { loader = 'tsx' } = {}) {
  const result = await build({
    stdin: { contents, resolveDir: repoRoot, loader },
    bundle: true,
    format: 'esm',
    minify: true,
    write: false,
    outfile: 'bundle.js',
    metafile: true,
    external: EXTERNALS,
  })
  assert.deepEqual(result.warnings, [], `Unexpected esbuild warnings:\n${result.warnings.map((w) => w.text).join('\n')}`)

  const jsFile = result.outputFiles.find((f) => f.path.endsWith('.js'))
  const cssFile = result.outputFiles.find((f) => f.path.endsWith('.css'))
  assert(jsFile, 'esbuild did not produce a JS output')

  const inputs = Object.keys(result.metafile.inputs).map((p) => p.replaceAll('\\', '/'))
  const outputInputs = Object.keys(
    result.metafile.outputs['bundle.js']?.inputs ?? {},
  ).map((p) => p.replaceAll('\\', '/'))

  return {
    jsBytes: jsFile.contents.length,
    jsGzip: gzipSync(jsFile.contents, { level: 9 }).length,
    jsText: jsFile.text,
    cssBytes: cssFile?.contents.length ?? 0,
    cssGzip: cssFile ? gzipSync(cssFile.contents, { level: 9 }).length : 0,
    cssText: cssFile?.text ?? '',
    inputs,
    outputInputs,
  }
}

const hasUpstream = (paths) => paths.some((p) => p.includes('@seekbuddy/dsh-ui'))

// 2. Stack via `@dsh-tavern/ui` package import: tiny JS, zero upstream widgets, zero unrelated kit components.
const pkgStack = await bundleSnippet(`export { Stack } from '@dsh-tavern/ui'`)
assert.equal(
  hasUpstream(pkgStack.outputInputs),
  false,
  `Stack via @dsh-tavern/ui retained upstream modules: ${pkgStack.outputInputs.filter((p) => p.includes('@seekbuddy/dsh-ui')).join(', ')}`,
)
assert(
  pkgStack.outputInputs.every(
    (p) => p === '<stdin>' || p.endsWith('/dist/components/Layout.js') || p.endsWith('/dist/utils.js') || p.endsWith('/dist/index.js'),
  ),
  `Stack via @dsh-tavern/ui retained unexpected modules: ${pkgStack.outputInputs.join(', ')}`,
)
assert(pkgStack.jsGzip < 2048, `Expected Stack gzip < 2048B, got ${pkgStack.jsGzip}B`)

// 3. Direct `./kit/dist/index.js` check (mirrors parent esbuild stdin check).
const distStack = await bundleSnippet(`export { Stack } from './kit/dist/index.js'`)
assert.equal(hasUpstream(distStack.outputInputs), false, 'Stack via ./kit/dist/index.js retained upstream modules')
assert(distStack.jsGzip < 2048, `Expected ./kit/dist/index.js Stack gzip < 2048B, got ${distStack.jsGzip}B`)

// 4. Button via `@dsh-tavern/ui` vs direct `./kit/src/components/Button.tsx`: no library-caused barrel bloat.
const pkgButton = await bundleSnippet(`export { Button } from '@dsh-tavern/ui'`)
const srcButton = await bundleSnippet(`export { Button } from './kit/src/components/Button.tsx'`)
const unrelatedKitFiles = pkgButton.outputInputs.filter(
  (p) =>
    p.includes('/dist/components/') &&
    !p.endsWith('/Button.js') &&
    !p.endsWith('/Icon.js') &&
    !p.endsWith('/Spinner.js') &&
    !p.endsWith('/Tooltip.js'),
)
assert.deepEqual(
  unrelatedKitFiles,
  [],
  `Button via @dsh-tavern/ui retained unrelated kit components: ${unrelatedKitFiles.join(', ')}`,
)
assert(
  pkgButton.jsGzip <= srcButton.jsGzip + 2048,
  `Button via @dsh-tavern/ui (${pkgButton.jsGzip}B gzip) exceeded direct source (${srcButton.jsGzip}B gzip) by > 2KB`,
)
// A smaller Button must not cause a Stack regression. Check each budget independently.
assert.equal(pkgStack.jsGzip, distStack.jsGzip, 'Stack export differs from its direct bundle')
assert(pkgButton.jsGzip < 8192, 'Button must stay below 8 KiB gzip')

// 5. Upstream subpath re-export (`Spinner`) does not pull in `@seekbuddy/dsh-ui` root bundle.
const pkgSpinner = await bundleSnippet(`export { Spinner } from '@dsh-tavern/ui'`)
assert(
  !pkgSpinner.outputInputs.some((p) => p.includes('@seekbuddy/dsh-ui/dist/index.js')),
  `Spinner pulled in @seekbuddy/dsh-ui root index.js: ${pkgSpinner.outputInputs.join(', ')}`,
)
assert(pkgSpinner.jsGzip < 4096, `Expected Spinner gzip < 4096B, got ${pkgSpinner.jsGzip}B`)

// 6. CSS sideEffects retention: importing tokens/standalone.css + style.css keeps full stylesheets while JS stays tree-shaken.
const stackWithCss = await bundleSnippet(`
  import '@dsh-tavern/ui/tokens/standalone.css'
  import '@dsh-tavern/ui/style.css'
  export { Stack } from '@dsh-tavern/ui'
`)
assert.equal(hasUpstream(stackWithCss.outputInputs), false, 'Stack + CSS retained upstream JS modules')
assert(stackWithCss.jsGzip < 2048, `Expected Stack + CSS JS gzip < 2048B, got ${stackWithCss.jsGzip}B`)
assert(stackWithCss.cssBytes > 50_000, `Expected retained CSS > 50KB, got ${stackWithCss.cssBytes}B`)
assert(stackWithCss.cssText.includes('--dsh-ui-text'), 'tokens/standalone.css content missing from bundle')
assert(stackWithCss.cssText.includes('.Layout_stack'), 'Layout_stack class missing from retained style.css')
assert(stackWithCss.cssText.includes('.Button_button'), 'Button_button class missing from retained style.css')
assert(stackWithCss.cssText.includes('.shared_popShell'), 'shared_popShell class missing from retained style.css')

// 7. Singleton contexts across modular ESM files (`FieldContext` and `TavernLocaleContext`).
const contextBundle = await bundleSnippet(`
  export { Field, Input, Alert, TavernUIProvider } from '@dsh-tavern/ui'
`)
const fieldModules = contextBundle.outputInputs.filter((p) => p.endsWith('/dist/components/Field.js'))
const localeModules = contextBundle.outputInputs.filter((p) => p.endsWith('/dist/locale.js'))
assert.equal(fieldModules.length, 1, `Expected singleton Field.js module, got ${fieldModules.join(', ')}`)
assert.equal(localeModules.length, 1, `Expected singleton locale.js module, got ${localeModules.join(', ')}`)

const ui = await import('@dsh-tavern/ui')
const fieldMarkup = renderToStaticMarkup(
  React.createElement(ui.Field, { label: '角色名称' }, React.createElement(ui.Input, { defaultValue: '林舟' })),
)
const labelFor = fieldMarkup.match(/<label[^>]*for="([^"]+)"/)?.[1]
const inputId = fieldMarkup.match(/<input[^>]*id="([^"]+)"/)?.[1]
assert(labelFor && inputId && labelFor === inputId, `FieldContext singleton failed: for=${labelFor} id=${inputId}`)

if (ui.TavernUIProvider) {
  const localeMarkup = renderToStaticMarkup(
    React.createElement(
      ui.TavernUIProvider,
      { locale: { closeAlert: 'Dismiss notice' } },
      React.createElement(ui.Alert, { closable: true, onClose: () => {} }, 'Body'),
    ),
  )
  assert(
    localeMarkup.includes('aria-label="Dismiss notice"'),
    `TavernLocaleContext singleton failed: ${localeMarkup}`,
  )
}

// 8. No checkout or absolute filesystem paths leaked into emitted JS build artifacts.
const distJsFiles = (await readdir(kitDistDir, { recursive: true }))
  .filter((p) => /\.m?js$/.test(p))
  .map((p) => p.replaceAll('\\', '/'))
  .sort()
assert(distJsFiles.length >= 25, `Expected modular JS artifacts in kit/dist, found ${distJsFiles.length}`)

const realRepoRoot = await realpath(repoRoot)
const realKitDir = await realpath(kitDir)
const forbiddenPathLiterals = [
  ...new Set([
    repoRoot,
    repoRoot.replaceAll('\\', '/'),
    realRepoRoot,
    realRepoRoot.replaceAll('\\', '/'),
    kitDir,
    kitDir.replaceAll('\\', '/'),
    realKitDir,
    realKitDir.replaceAll('\\', '/'),
  ]),
]
const absoluteNamespacePathRe = /\/\/\s*css-module-map:(?:\/|[A-Za-z]:[\\/])/
let cssMapCommentCount = 0
for (const rel of distJsFiles) {
  const content = await readFile(resolve(kitDistDir, rel), 'utf8')
  for (const forbidden of forbiddenPathLiterals) {
    assert(
      !content.includes(forbidden),
      `Emitted artifact kit/dist/${rel} leaked checkout path "${forbidden}"`,
    )
  }
  assert(
    !absoluteNamespacePathRe.test(content),
    `Emitted artifact kit/dist/${rel} contains an absolute css-module-map path`,
  )
  for (const match of content.matchAll(/\/\/\s*css-module-map:([^\r\n]+)/g)) {
    cssMapCommentCount += 1
    const key = match[1].trim()
    assert(
      key.startsWith('src/') && !key.includes('..') && !key.includes('\\'),
      `Emitted artifact kit/dist/${rel} has non-project-relative css-module-map key: ${key}`,
    )
  }
}
assert(cssMapCommentCount >= 20, `Expected project-relative css-module-map entries, found ${cssMapCommentCount}`)

console.log(
  [
    'bundle-size passed:',
    `  @dsh-tavern/ui Stack        ${pkgStack.jsBytes}B raw / ${pkgStack.jsGzip}B gzip (${pkgStack.outputInputs.length} modules, 0 upstream)`,
    `  ./kit/dist/index.js Stack   ${distStack.jsBytes}B raw / ${distStack.jsGzip}B gzip`,
    `  @dsh-tavern/ui Stack + CSS  ${stackWithCss.jsGzip}B JS gzip + ${stackWithCss.cssBytes}B CSS (${stackWithCss.cssGzip}B gzip retained)`,
    `  @dsh-tavern/ui Spinner      ${pkgSpinner.jsBytes}B raw / ${pkgSpinner.jsGzip}B gzip`,
    `  @dsh-tavern/ui Button       ${pkgButton.jsBytes}B raw / ${pkgButton.jsGzip}B gzip (src: ${srcButton.jsBytes}B / ${srcButton.jsGzip}B gzip)`,
    `  kit/dist JS artifacts       ${distJsFiles.length} files clean (0 checkout paths, ${cssMapCommentCount} relative css-module-map keys)`,
  ].join('\n'),
)
