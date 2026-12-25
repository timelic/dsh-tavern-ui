---
title: CodeBlock 代码块
order: 18
group:
  title: 信息展示
  order: 5
---

# CodeBlock 代码块

从子入口 `@dsh-tavern/ui/markdown` 导入，直接共享 DSH 原生 `CodeBlock`：基于 Shiki 的惰性语法高亮代码块，支持行号（复制源码时自动剥离行号）、一键复制、流式增量高亮与 unified diff 着色。

## 语法高亮与行号

```tsx
import React from 'react'
import { CodeBlock } from '@dsh-tavern/ui/markdown'

const sample = `export function buildOpening(player: string) {
  return \`\${player}，夜航船十分钟后解缆，还赶得上。\`;
}`

export default function Demo() {
  return (
    <CodeBlock
      lang="ts"
      code={sample}
      lineNumbers
      copyLabel="复制代码"
      copiedLabel="已复制"
    />
  )
}
```

## JSON 配置展示

```tsx
import React from 'react'
import { CodeBlock } from '@dsh-tavern/ui/markdown'

const config = `{
  "preset": "narrative-v2",
  "temperature": 0.85,
  "worldbooks": ["harbor-notes", "night-ferry"]
}`

export default function Demo() {
  return <CodeBlock lang="json" code={config} copyLabel="复制 JSON" copiedLabel="已复制" />
}
```

## API

| 参数        | 说明                                       | 类型      | 默认值  |
| ----------- | ------------------------------------------ | --------- | ------- |
| code        | 源码字符串                                 | `string`  | 必填    |
| lang        | 语言标识（如 `'ts'`、`'json'`、`'diff'`）  | `string`  | —       |
| lineNumbers | 显示左侧行号栏（复制时不含行号）           | `boolean` | `false` |
| showHeader  | 显示语言标签与复制按钮顶栏                 | `boolean` | `true`  |
| diff        | 强制开启或关闭统一 diff 行着色             | `boolean` | —       |
| streaming   | 流式输出时启用增量高亮会话                 | `boolean` | `false` |
| copyLabel   | 复制按钮空闲文案                           | `string`  | 必填    |
| copiedLabel | 复制成功反馈文案                           | `string`  | 必填    |
