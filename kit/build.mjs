import { build } from 'esbuild'
import { copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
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

// Guard: verify zero upstream @seekbuddy/dsh-ui references anywhere in the bundle.
for (const inputPath of Object.keys(cssPass.metafile.inputs)) {
  if (inputPath.includes('@seekbuddy/dsh-ui')) {
    throw new Error(`Forbidden upstream dependency detected in kit build: ${inputPath}`)
  }
}

const orderedCss = Object.keys(cssOutput.inputs)
const orderedCssSet = new Set(orderedCss)
const metaCssCount = Object.keys(cssPass.metafile.inputs).filter((p) => p.endsWith('.css')).length
if (orderedCss.length !== metaCssCount) {
  throw new Error(
    `CSS input count mismatch: ${orderedCss.length} in dist/index.css vs ${metaCssCount} in metafile`,
  )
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

// 3. Emit modular 1-to-1 ESM files mirroring src/ for optimal bundler tree-shaking.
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
  throw new Error(
    `Unexpected warnings in modular build:\n${modularPass.warnings.map((w) => w.text).join('\n')}`,
  )
}

// Clean up any stale v0.1 artifacts
await Promise.all([
  rm(join(DIST_DIR, 'host.mjs'), { force: true }),
  rm(join(DIST_DIR, 'host.d.mts'), { force: true }),
  rm(join(DIST_DIR, 'blocks.js'), { force: true }),
  rm(join(DIST_DIR, 'blocks.d.ts'), { force: true }),
  rm(join(DIST_DIR, 'markdown.js'), { force: true }),
  rm(join(DIST_DIR, 'markdown.d.ts'), { force: true }),
  rm(join(DIST_DIR, 'theme.js'), { force: true }),
  rm(join(DIST_DIR, 'theme.d.ts'), { force: true }),
  rm(join(DIST_DIR, 'icons.js'), { force: true }),
  rm(join(DIST_DIR, 'icons.d.ts'), { force: true }),
  rm(join(DIST_DIR, 'tokens.css'), { force: true }),
])

// 4. Copy pure semantic token sheets & emit layer-style helper for host injection.
await mkdir(join(DIST_DIR, 'tokens'), { recursive: true })
const [standaloneTokensCss, hostTokensCss] = await Promise.all([
  readFile(join(SRC_DIR, 'tokens/standalone.css'), 'utf8'),
  readFile(join(SRC_DIR, 'tokens/dsh-host.css'), 'utf8'),
])

const minifiedCssPass = await build({
  stdin: { contents: indexCss, loader: 'css' },
  write: false,
  minify: true,
})
const minifiedCss = minifiedCssPass.outputFiles[0].text

await Promise.all([
  writeFile(join(DIST_DIR, 'index.css'), indexCss),
  copyFile(join(SRC_DIR, 'tokens/standalone.css'), join(DIST_DIR, 'tokens/standalone.css')),
  copyFile(join(SRC_DIR, 'tokens/dsh-host.css'), join(DIST_DIR, 'tokens/dsh-host.css')),
  writeFile(
    join(DIST_DIR, 'layer-style.mjs'),
    `export const css = ${JSON.stringify(minifiedCss)}
export const standaloneTokensCss = ${JSON.stringify(standaloneTokensCss)}
export const hostTokensCss = ${JSON.stringify(hostTokensCss)}
export function wrapLayer(content, layer = 'dsh.primitives') {
  return \`@layer \${layer} {\\n\${content}\\n}\`
}
export const layeredCss = wrapLayer(css, 'dsh.primitives')
export const layeredHostTokensCss = wrapLayer(hostTokensCss, 'dsh.tokens')
`,
  ),
  writeFile(
    join(DIST_DIR, 'layer-style.d.mts'),
    `export declare const css: string
export declare const standaloneTokensCss: string
export declare const hostTokensCss: string
export declare function wrapLayer(content: string, layer?: string): string
export declare const layeredCss: string
export declare const layeredHostTokensCss: string
`,
  ),
])
