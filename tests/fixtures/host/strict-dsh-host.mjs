import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import * as dshUi from '@seekbuddy/dsh-ui'
import * as dshIcons from '@seekbuddy/dsh-ui/icons'

const HERE = dirname(fileURLToPath(import.meta.url))
export const DSH_PACKAGE_NAME = '@deepseek-ai/dsh-client-ui-primitives'
export const DSH_BASELINE_VERSION = '0.3.0-rc.4'

const DSH_SOURCE = Object.assign(Object.create(null), dshUi, dshIcons)

export const loadDshPrimitivesManifest = () =>
  JSON.parse(readFileSync(join(HERE, `dsh-primitives-${DSH_BASELINE_VERSION}.json`), 'utf8'))

export function createStrictDshPrimitives({ omit = [] } = {}) {
  const manifest = loadDshPrimitivesManifest()
  const manifestSet = new Set(manifest.exports)
  const omitSet = new Set(omit)
  for (const name of omitSet) {
    if (!manifestSet.has(name)) throw new Error(`Cannot omit "${name}": absent from ${manifest.package}@${manifest.version}`)
  }
  const out = Object.create(null)
  for (const name of manifest.exports) {
    if (!omitSet.has(name) && Object.hasOwn(DSH_SOURCE, name)) out[name] = DSH_SOURCE[name]
  }
  return Object.freeze(out)
}

export function extractStaticHostPrimitiveRefs(source) {
  const refs = new Set()
  for (const [, v] of source.matchAll(/\bvar\s+([A-Za-z0-9_$]+)\s*=\s*require\(["'](@seekbuddy\/dsh-ui(?:\/icons)?)["']\)/g)) {
    for (const m of source.matchAll(new RegExp(`\\b${v.replace(/\$/g, '\\$')}\\.([A-Za-z_$][\\w$]*)`, 'g'))) refs.add(m[1])
  }
  return [...refs].sort()
}
