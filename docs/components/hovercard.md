---
title: HoverCard 悬停卡片
order: 6
group:
  title: 菜单与浮层
  order: 3
---

# HoverCard 悬停卡片

直接共享 DSH 原生 `HoverCard` 与 `HoverCardGroup`：用于鼠标悬停或键盘聚焦时展示可阅读、可选中甚至带复制按钮的预览卡片。支持宽限期防抖，触摸设备不会误触。

## 主题材质预览与一键复制

```tsx
import React from 'react'
import { Button, HoverCard, Inline, Stack, Text } from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <Inline gap={12}>
      <HoverCard
        surface="theme"
        openDelayMs={150}
        anchor={
          <Button variant="outline" size="sm">
            悬停查看人物卡摘要
          </Button>
        }
        content={
          <Stack gap={4} style={{ maxWidth: 240 }}>
            <Text variant="secondaryStrong">林舟 · 夜航来信</Text>
            <Text variant="caption" tone="secondary">
              海岸灯塔线 · 常驻 2 条世界书设定 · 建议搭配叙事预设游玩。
            </Text>
          </Stack>
        }
      />
      <HoverCard
        openDelayMs={150}
        copyText="dsh-tavern://card/linzhou"
        copyLabel="复制卡片链接"
        copiedLabel="已复制"
        anchor={
          <Button variant="ghost" size="sm">
            悬停复制链接
          </Button>
        }
        content="dsh-tavern://card/linzhou"
      />
    </Inline>
  )
}
```

## 分组共享等待（HoverCardGroup）

列表内多个预览项包裹在 `HoverCardGroup` 中并设置 `grouped`，首次悬停等待后，指针移动到相邻项时立即切换卡片。

```tsx
import React from 'react'
import { Badge, HoverCard, HoverCardGroup, Inline } from '@dsh-tavern/ui'

export default function Demo() {
  const entries = [
    ['渡口手记', '北岸客轮每周五晚十点靠岸，雾天停航。'],
    ['灯塔守则', '防波堤外侧十点后禁止通行。'],
    ['旧城档案', '记载三十年前海难事件的剪报合集。'],
  ]
  return (
    <HoverCardGroup>
      <Inline gap={8}>
        {entries.map(([name, desc]) => (
          <HoverCard
            key={name}
            grouped
            surface="theme"
            openDelayMs={200}
            anchor={<Badge tone="neutral">{name}</Badge>}
            content={desc}
          />
        ))}
      </Inline>
    </HoverCardGroup>
  )
}
```

## API

| 参数        | 说明                                       | 类型                    | 默认值      |
| ----------- | ------------------------------------------ | ----------------------- | ----------- |
| anchor      | 触发锚点元素                               | `ReactNode`             | 必填        |
| content     | 卡片内展示内容                             | `ReactNode`             | 必填        |
| surface     | 紧凑卡片表面配色（`dark` 深底或跟随主题）  | `'dark' \| 'theme'`     | `'dark'`    |
| openDelayMs | 悬停展开延迟（毫秒）                       | `number`                | `500`       |
| grouped     | 配合 `HoverCardGroup` 共享首次展开延迟     | `boolean`               | `false`     |
| side        | 优先水平方向                               | `'end' \| 'start'`      | `'end'`     |
| copyText    | 提供后在卡片上展示一键复制按钮             | `string`                | —           |
| disabled    | 禁用悬停展开                               | `boolean`               | `false`     |
