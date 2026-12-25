import { build } from 'esbuild'
import { copyFile, mkdir, readdir, writeFile } from 'node:fs/promises'
import { join, relative, resolve } from 'node:path'

const KIT_DIR = process.cwd()
const SRC_DIR = resolve(KIT_DIR, 'src')
const DIST_DIR = resolve(KIT_DIR, 'dist')
const toRelPosix = (p) => relative(KIT_DIR, p).replaceAll('\\', '/')

// 1. Single-entry CSS pass preserves exact aggregate dist/index.css order and CSS module identity.
const cssPass = await build({
  entryPoints: ['src/index.tsx'],
  outfile: 'dist/index.js',
  bundle: true,
  format: 'esm',
  packages: 'external',
  write: false,
  metafile: true,
})
const indexCss = cssPass.outputFiles.find((f) => f.path.endsWith('.css'))?.text
const cssOutput = Object.entries(cssPass.metafile.outputs).find(([p]) => p.endsWith('.css'))?.[1]
if (!indexCss || !cssOutput) throw new Error('Expected CSS output from src/index.tsx')

const orderedCss = Object.keys(cssOutput.inputs)
const orderedCssSet = new Set(orderedCss)
const metaCssCount = Object.keys(cssPass.metafile.inputs).filter((p) => p.endsWith('.css')).length
if (orderedCss.length !== metaCssCount) {
  throw new Error(`CSS input count mismatch: ${orderedCss.length} in dist/index.css vs ${metaCssCount} in metafile`)
}

// 2. Extract exact CSS module symbol maps in identical import order via esbuild's local-css loader.
const virtualMapSource =
  orderedCss
    .map((p, i) =>
      p.endsWith('.module.css')
        ? `import m${i} from ${JSON.stringify('./' + p)};`
        : `import ${JSON.stringify('./' + p)};`,
    )
    .join('\n') +
  '\nexport default {' +
  orderedCss
    .map((p, i) => (p.endsWith('.module.css') ? `${JSON.stringify(p)}: m${i}` : null))
    .filter(Boolean)
    .join(',') +
  '};\n'

const mapPass = await build({
  stdin: { contents: virtualMapSource, resolveDir: KIT_DIR, loader: 'js' },
  outfile: 'virtual-css-maps.js',
  bundle: true,
  format: 'esm',
  write: false,
})
const mapCss = mapPass.outputFiles.find((f) => f.path.endsWith('.css'))?.text
const mapJs = mapPass.outputFiles.find((f) => f.path.endsWith('.js'))?.text
if (!mapCss || !mapJs) throw new Error('Failed to extract CSS module maps')
if (mapCss !== indexCss) {
  throw new Error('CSS module map pass diverged from src/index.tsx aggregate CSS')
}

const { default: rawCssMaps } = await import(
  `data:text/javascript;base64,${Buffer.from(mapJs).toString('base64')}`
)
const cssMaps = new Map(Object.entries(rawCssMaps))
for (const [relPath, symbolMap] of cssMaps) {
  for (const symbolName of Object.values(symbolMap)) {
    if (!indexCss.includes(symbolName)) {
      throw new Error(`CSS module symbol "${symbolName}" from ${relPath} missing in dist/index.css`)
    }
  }
}

// 3. Emit modular 1-to-1 ESM files mirroring src/ so bundlers can tree-shake per component/module
// while preserving singleton contexts (FieldContext, TavernLocaleContext, etc.) and exact CSS classes.
const entryPoints = (await readdir(SRC_DIR, { recursive: true, withFileTypes: true }))
  .filter((e) => e.isFile() && /\.(tsx?|mts)$/.test(e.name) && !/\.d\.m?ts$/.test(e.name))
  .map((e) => toRelPosix(join(e.parentPath, e.name)))
  .sort()

const modularPass = await build({
  entryPoints,
  outdir: DIST_DIR,
  outbase: SRC_DIR,
  bundle: true,
  splitting: false,
  format: 'esm',
  packages: 'external',
  plugins: [
    {
      name: 'modular-esm',
      setup(builder) {
        builder.onResolve({ filter: /^\./ }, async (args) => {
          if (args.kind === 'entry-point' || args.pluginData?.skip) return undefined
          const resolved = await builder.resolve(args.path, {
            resolveDir: args.resolveDir,
            kind: args.kind,
            pluginData: { skip: true },
          })
          if (resolved.errors.length || !resolved.path) return undefined
          if (resolved.path.endsWith('.css')) {
            const relPath = toRelPosix(resolved.path)
            if (cssMaps.has(relPath)) return { path: relPath, namespace: 'css-module-map' }
            if (orderedCssSet.has(relPath)) return { path: relPath, namespace: 'css-bundled' }
            return undefined
          }
          if (
            /\.(tsx?|mts)$/.test(resolved.path) &&
            !/\.d\.m?ts$/.test(resolved.path) &&
            !relative(SRC_DIR, resolved.path).startsWith('..')
          ) {
            let relOut = relative(args.resolveDir, resolved.path)
              .replace(/\.(tsx?|mts)$/, '.js')
              .replaceAll('\\', '/')
            if (!relOut.startsWith('.')) relOut = './' + relOut
            return { path: relOut, external: true }
          }
          return undefined
        })
        builder.onLoad({ filter: /.*/, namespace: 'css-module-map' }, (args) => ({
          contents: JSON.stringify(cssMaps.get(args.path)),
          loader: 'json',
        }))
        builder.onLoad({ filter: /.*/, namespace: 'css-bundled' }, () => ({
          contents: '',
          loader: 'js',
        }))
      },
    },
  ],
})
if (modularPass.warnings.length) {
  throw new Error(`Unexpected warnings in modular build:\n${modularPass.warnings.map((w) => w.text).join('\n')}`)
}

await mkdir(DIST_DIR, { recursive: true })
await Promise.all([
  writeFile(join(DIST_DIR, 'index.css'), indexCss),
  copyFile(new URL(import.meta.resolve('@seekbuddy/dsh-ui/tokens.css')), join(DIST_DIR, 'tokens.css')),
])

// 4. Bundle only the selected extension modules for host.mjs. Their own Button and icon imports
// must resolve to the same DSH instance as our controls, even under @include-esm.
const base = '@seekbuddy/dsh-ui'
const external = ['react', 'react-dom', base, base + '/icons']
const { outputFiles, metafile } = await build({
  entryPoints: ['src/index.tsx'],
  outfile: 'dist/index.js',
  bundle: true,
  format: 'cjs',
  write: false,
  metafile: true,
  plugins: [
    {
      name: 'host-peers',
      setup(builder) {
        builder.onResolve({ filter: /.*/ }, ({ path }) =>
          external.includes(path) || path.startsWith('react/') ? { path, external: true } : undefined,
        )
      },
    },
  ],
})
if (
  Object.keys(metafile.inputs).some((path) =>
    /node_modules\/(react(-dom)?\/|@seekbuddy\/dsh-ui\/dist\/(icons|index)\.js)/.test(path),
  )
)
  throw Error('Bundled host peer')
const file = (ext) => outputFiles.find((f) => f.path.endsWith(ext)).text
const rawCss = file('.css')
await Promise.all([
  writeFile(
    join(DIST_DIR, 'host.mjs'),
    `
export const css = ${JSON.stringify(rawCss)}
export function wrapLayer(layer = 'dsh.primitives') {
  return \`@layer \${layer} {\\n\${css}\\n}\`
}
export const layeredCss = wrapLayer('dsh.primitives')
export function createHostUI(load) {
  const module = { exports: {} }
  const require = id => load(id === "${base}" || id === "${base}/icons"
    ? "@deepseek-ai/dsh-client-ui-primitives" : id)
  ${file('.js')}
  return module.exports
}`,
  ),
  writeFile(
    join(DIST_DIR, 'host.d.mts'),
    `export declare const css: string
export declare const layeredCss: string
export declare function wrapLayer(layer?: string): string
export declare function createHostUI(load: (name: string) => unknown): typeof import('./index.js')`,
  ),
])
