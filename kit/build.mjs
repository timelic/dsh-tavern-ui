import { build } from 'esbuild'
import { copyFile, writeFile } from 'node:fs/promises'

const config = { entryPoints: ['src/index.tsx'], outfile: 'dist/index.js', bundle: true }
await build({ ...config, format: 'esm', packages: 'external' })

await build({ entryPoints: ['src/icons.ts'], outfile: 'dist/icons.js', format: 'esm' })
await build({ entryPoints: ['src/theme.ts'], outfile: 'dist/theme.js', format: 'esm', packages: 'external' })
await build({ entryPoints: ['src/markdown.ts'], outfile: 'dist/markdown.js', format: 'esm', packages: 'external' })
await build({ entryPoints: ['src/blocks.ts'], outfile: 'dist/blocks.js', format: 'esm', packages: 'external' })
await copyFile(new URL(import.meta.resolve('@seekbuddy/dsh-ui/tokens.css')), 'dist/tokens.css')

// Bundle only the selected extension modules. Their own Button and icon imports must
// resolve to the same DSH instance as our controls, even under @include-esm.
const base = '@seekbuddy/dsh-ui'
const external = ['react', 'react-dom', base, base + '/icons']
const { outputFiles, metafile } = await build({
  ...config,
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
await writeFile(
  'dist/host.mjs',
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
)
await writeFile(
  'dist/host.d.mts',
  `export declare const css: string
export declare const layeredCss: string
export declare function wrapLayer(layer?: string): string
export declare function createHostUI(load: (name: string) => unknown): typeof import('./index.js')`,
)
