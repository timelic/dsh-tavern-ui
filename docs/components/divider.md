---
title: Divider 分割线
order: 4
group:
  title: 布局与分组
  order: 4
---

# Divider 分割线

采用 DSH 0.5px 发丝线（`--dsh-hairline-width`）分隔同一层级内容，支持可选居中文字标签（`label`）。`Section` 内部已自动在设置行之间绘制分割线，无需手动添加。

## 基础用法

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <UI.Stack gap={12}>
      <strong>渡口手记</strong>
      <span>收录 5 个世界书条目</span>
      <UI.Divider />
      <UI.Inline>
        <UI.Badge tone="info">常驻</UI.Badge>夜航班次
      </UI.Inline>
    </UI.Stack>
  )
}
```

## 带文字标签与卡片分隔

```tsx
import React from 'react'
import { Button, Card, Divider, Inline, Stack } from '@dsh-tavern/ui'

export default () => (
  <Card padding="md">
    <Stack gap={12}>
      <div>
        <strong>当前预设 · 叙事预设</strong>
        <div style={{ color: 'var(--dsw-alias-label-tertiary)', fontSize: 12, marginTop: 2 }}>
          温度 0.8 · 多项候选
        </div>
      </div>
      <Divider label="快捷操作" />
      <Inline>
        <Button variant="outline" size="sm">
          编辑预设
        </Button>
        <Button variant="ghost" size="sm">
          重置
        </Button>
      </Inline>
    </Stack>
  </Card>
)
```

## API

| 参数      | 说明                         | 类型        | 默认值 |
| --------- | ---------------------------- | ----------- | ------ |
| label     | 可选居中文字标签（12px 弱化色） | `ReactNode` | —      |
| className | 自定义类名                   | `string`    | —      |
