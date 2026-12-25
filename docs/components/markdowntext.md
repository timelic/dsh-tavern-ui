---
title: MarkdownText 富文本
order: 16
group:
  title: 信息展示
  order: 5
---

# MarkdownText 富文本

从子入口 `@dsh-tavern/ui/markdown` 导入，直接共享 DSH 原生 `MarkdownText`：面向不可信模型与用户输出的安全 GFM + TeX 数学公式渲染器，自动剥离原始 HTML、拦截不安全协议，并支持流式增量解析。适合故事正文、指南文档与世界书详情展示。

## 正文与紧凑变体

```tsx
import React from 'react'
import { Card, SegmentedControl, Stack } from '@dsh-tavern/ui'
import { MarkdownText } from '@dsh-tavern/ui/markdown'

const labels = {
  code: { copyLabel: '复制代码', copiedLabel: '已复制' },
  footnotes: '脚注',
}

const sample = `### 渡口手记

防波堤上的灯塔每晚**十点熄灭**，客轮只在周五靠岸。

- 常驻设定：\`harbor-rules\`
- 触发关键词：灯塔、客轮、防波堤

> 「别站在防波堤外侧，海雾上来后看不清回程的灯。」`

export default function Demo() {
  const [variant, setVariant] = React.useState<'body' | 'compact'>('body')
  return (
    <Stack gap={12}>
      <SegmentedControl
        id="md-variant"
        label="排版密度"
        value={variant}
        onChange={setVariant}
        options={[
          { value: 'body', label: '标准正文（body）' },
          { value: 'compact', label: '紧凑思考（compact）' },
        ]}
      />
      <Card padding="md">
        <MarkdownText text={sample} variant={variant} labels={labels} />
      </Card>
    </Stack>
  )
}
```

## API

| 参数      | 说明                                             | 类型                  | 默认值   |
| --------- | ------------------------------------------------ | --------------------- | -------- |
| text      | Markdown 源文本                                  | `string`              | 必填     |
| labels    | 代码块复制与脚注的本地化文案（建议保持引用稳定） | `MarkdownLabels`      | 必填     |
| variant   | `'body'` 标准正文；`'compact'` 13px 紧凑思考区   | `'body' \| 'compact'` | `'body'` |
| streaming | 流式输出时启用增量块缓存                         | `boolean`             | `false`  |
| omitHtml  | 静默忽略原始 HTML 而非作为纯文本展示             | `boolean`             | `false`  |
