// Read-only inventory. A literal class match cannot prove that a view is reachable.
import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync } from 'node:fs'
import { resolve } from 'node:path'

const cwd = resolve(process.env.DSH_TAVERN_ROOT || resolve(import.meta.dirname, '../../dsh-tavern'))
const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 })
const read = file => readFileSync(resolve(cwd, file), 'utf8')
const names = /\b(?:dsh-tavern|dsh-card|ap|fork)-[\w-]+/g
const code = new Set()
const tests = new Set()
for (const file of git('ls-files', '-z').split('\0')) {
  if (!/\.(?:[cm]?js|jsx|ts|tsx|html|java)$/.test(file)) continue
  if (/(^|\/)(docs|examples|vendor)\/|\/lib\/client|\/packages\/dsh-tavern\/client\.js/.test(file)) continue
  const found = /(^|\/)(tests?|__tests__)\/|\.test\./.test(file) ? tests : code
  for (const name of read(file).match(names) ?? []) found.add(name)
}

const dir = 'tavern-plugin/lib/client-assets'
const groups = []
let total = 0
for (const file of readdirSync(resolve(cwd, dir)).filter(file => file.endsWith('.css')).sort()) {
  const css = read(dir + '/' + file).replace(/\/\*[\s\S]*?\*\//g, comment => comment.replace(/[^\n]/g, ' '))
  const pending = new Map()
  for (const [i, line] of css.split('\n').entries()) {
    for (const [, name] of line.matchAll(/\.((?:dsh-tavern|dsh-card|ap|fork)-[\w-]+)/g)) {
      if (!code.has(name) && !pending.has(name)) pending.set(name, i + 1)
    }
  }
  total += pending.size
  const rows = [...pending].map(([name, line]) => '- `' + name + '` L' + line + (tests.has(name) ? ' ＊' : ''))
  groups.push('## ' + file + '（' + rows.length + '）\n\n' + (rows.join('\n') || '未发现候选。'))
}

console.log('# 旧样式复查表\n')
console.log('酒馆 `' + git('rev-parse', '--short', 'HEAD').trim() + '`，共 ' + total + ' 个待核对项，按文件去重。L 表示首次出现行号，＊ 表示测试中有同名标记。\n')
console.log('在组件库根目录执行 `node tests/tavern-css-review.mjs > architecture/CSS-REVIEW.md` 更新。默认读取同级 dsh-tavern，也可指定 DSH_TAVERN_ROOT。\n')
console.log('扫描顶层 CSS 中 dsh-tavern-、dsh-card-、ap-、fork- 四类类名，排除在受 Git 跟踪的脚本、HTML 和 Java 中出现的字面量。文档、示例、vendor 和客户端构建产物不作为调用证据。\n')
console.log('动态拼接、外部插件和作者模板都可能使用这些类。逐项核对实际 DOM 与组合选择器后再删。例如 question-tag-* 由候选类型拼接。处理进度见[收尾清单](./FRONTEND-CLEANUP.md)。\n')
console.log(groups.join('\n\n').trimEnd())
