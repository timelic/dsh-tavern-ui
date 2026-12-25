---
title: DisclosureRow 折叠行
order: 11
group:
  title: 信息展示
  order: 5
---

# DisclosureRow 折叠行

直接共享 DSH 原生 `DisclosureRow`：24px 紧凑过程行，悬停时前导图标平滑预览展开箭头，支持运行态扫光（`running`）与独立右侧附属操作（`headerAccessory`）。适用于思考流、世界书命中记录与后台记忆整理过程展示。

## 过程折叠与运行态扫光

```tsx
import React from 'react'
import { Button, DisclosureRow, Icon, Stack, Text } from '@dsh-tavern/ui'

export default function Demo() {
  const [open, setOpen] = React.useState(true)
  const [running, setRunning] = React.useState(false)

  return (
    <Stack gap={12}>
      <Button size="sm" variant="outline" onClick={() => setRunning((v) => !v)} style={{ alignSelf: 'flex-start' }}>
        {running ? '停止运行态' : '切换运行态扫光'}
      </Button>
      <DisclosureRow
        icon={<Icon name="sparkle" size={14} />}
        title={running ? '正在检索世界书条目…' : '已命中 2 条世界书设定'}
        open={open}
        expandable
        expandOnRowClick
        running={running}
        onToggle={() => setOpen((v) => !v)}
        collapsedContent={
          <Text variant="caption" tone="tertiary">
            · 渡口手记 / 夜航班次
          </Text>
        }
      >
        <div style={{ padding: '6px 0 2px 22px' }}>
          <Text variant="secondary" tone="secondary">
            按关键词「灯塔」「客轮」自动注入上下文，共占用 2.4 KB。
          </Text>
        </div>
      </DisclosureRow>
    </Stack>
  )
}
```

## 带右侧附属操作（headerAccessory）

```tsx
import React from 'react'
import { Button, DisclosureRow, Icon, Text } from '@dsh-tavern/ui'

export default function Demo() {
  const [open, setOpen] = React.useState(false)
  const [note, setNote] = React.useState('')

  return (
    <DisclosureRow
      icon={<Icon name="book" size={14} />}
      title="后台长期记忆摘要"
      open={open}
      expandable
      expandOnRowClick
      onToggle={() => setOpen((v) => !v)}
      headerAccessory={
        <Button size="sm" variant="ghost" onClick={() => setNote('已触发重新整理')}>
          重新整理
        </Button>
      }
    >
      <div style={{ padding: '6px 0 2px 22px' }}>
        <Text variant="secondary" tone="secondary">
          {note || '当前记忆摘要覆盖第 1–8 回合，共计 420 字。'}
        </Text>
      </div>
    </DisclosureRow>
  )
}
```

## API

| 参数             | 说明                                 | 类型         | 默认值  |
| ---------------- | ------------------------------------ | ------------ | ------- |
| icon             | 收起态前导图标                       | `ReactNode`  | 必填    |
| title            | 折叠行标题                           | `string`     | 必填    |
| open             | 受控展开状态                         | `boolean`    | 必填    |
| expandable       | 是否允许展开                         | `boolean`    | 必填    |
| onToggle         | 展开/收起切换回调                    | `() => void` | 必填    |
| running          | 运行中时启用 DSH `TextShimmer` 扫光  | `boolean`    | `false` |
| expandOnRowClick | 点击整行均可切换展开                 | `boolean`    | `false` |
| collapsedContent | 收起态紧随标题后的弱化摘要           | `ReactNode`  | —       |
| headerAccessory  | 标题行右侧独立操作（不触发折叠）     | `ReactNode`  | —       |
| children         | 展开后的详情内容                     | `ReactNode`  | —       |
