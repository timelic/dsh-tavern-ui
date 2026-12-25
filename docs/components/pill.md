---
title: Pill 筛选胶囊
order: 8
group:
  title: 信息展示
  order: 5
---

# Pill 筛选胶囊

直接共享 DSH 原生 `Pill`：传入 `onClick` 时渲染为可独立开关的胶囊按钮（支持多选筛选条件），不传 `onClick` 时作为静态胶囊标签。只读微型角标请用 [Badge](/components/badge)，互斥单选请用 [SegmentedControl](/components/segmentedcontrol)。

## 多选标签筛选

```tsx
import React from 'react'
import { Inline, Pill, Stack, Text } from '@dsh-tavern/ui'

export default function Demo() {
  const [selected, setSelected] = React.useState<string[]>(['海岸', '慢节奏'])
  const toggle = (tag: string) =>
    setSelected((prev) => (prev.includes(tag) ? prev.filter((x) => x !== tag) : [...prev, tag]))

  return (
    <Stack gap={10}>
      <Inline gap={6}>
        {['日常', '海岸', '慢节奏', '悬疑', '旅行'].map((tag) => (
          <Pill key={tag} active={selected.includes(tag)} onClick={() => toggle(tag)}>
            {tag}
          </Pill>
        ))}
      </Inline>
      <Text variant="caption" tone="tertiary">
        已选条件：{selected.length ? selected.join('、') : '全部'}
      </Text>
    </Stack>
  )
}
```

## 静态胶囊形态

```tsx
import React from 'react'
import { Inline, Pill } from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <Inline gap={6}>
      <Pill>退出码 0</Pill>
      <Pill active>常驻世界书</Pill>
    </Inline>
  )
}
```

## API

| 参数      | 说明                                     | 类型                  | 默认值  |
| --------- | ---------------------------------------- | --------------------- | ------- |
| active    | 是否处于激活选中态                       | `boolean`             | `false` |
| onClick   | 点击回调；省略时渲染为静态 `<span>`      | `MouseEventHandler`   | —       |
| children  | 胶囊文本或内容                           | `ReactNode`           | —       |
| className | 额外类名                                 | `string`              | —       |
