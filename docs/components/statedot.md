---
title: StateDot 状态点
order: 5
group:
  title: 状态反馈
  order: 6
---

# StateDot 状态点

直接导出 DSH 原生 `StateDot`，用于在模型、任务、连接或进度步骤旁标识状态。`ongoing` 使用与 DSH 一致的同相合成层呼吸旋转动画；节点本身为 `aria-hidden`，旁边应配合清晰文字。

## 五种状态

```tsx
import React from 'react'
import { Inline, StateDot } from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <Inline gap={16}>
      <Inline gap={4}>
        <StateDot state="done" />
        已连接
      </Inline>
      <Inline gap={4}>
        <StateDot state="ongoing" />
        连接中
      </Inline>
      <Inline gap={4}>
        <StateDot state="warning" />
        待配置
      </Inline>
      <Inline gap={4}>
        <StateDot state="error" />
        连接失败
      </Inline>
      <Inline gap={4}>
        <StateDot state="idle" />
        未启用
      </Inline>
    </Inline>
  )
}
```

## 进度步骤外观（step）

传入 `appearance="step"` 渲染任务清单与分步向导中的实心勾、进行中与等待圆环。

```tsx
import React from 'react'
import { Inline, Stack, StateDot } from '@dsh-tavern/ui'

export default () => (
  <Stack gap={8}>
    <Inline gap={8}>
      <StateDot state="done" appearance="step" size={16} />
      <span>1. 读取人物卡与开场白</span>
    </Inline>
    <Inline gap={8}>
      <StateDot state="ongoing" appearance="step" size={16} />
      <span>2. 索引关联世界书条目…</span>
    </Inline>
    <Inline gap={8}>
      <StateDot state="idle" appearance="step" size={16} />
      <span style={{ color: 'var(--dsw-alias-label-tertiary)' }}>3. 准备开局对话</span>
    </Inline>
  </Stack>
)
```

## API

| 参数       | 说明                                         | 类型                                              | 默认值  |
| ---------- | -------------------------------------------- | ------------------------------------------------- | ------- |
| state      | 状态类型                                     | `'done' \| 'ongoing' \| 'warning' \| 'error' \| 'idle'` | 必填 |
| appearance | `'dot'` 圆点；`'step'` 勾选/进度步骤圆环     | `'dot' \| 'step'`                                 | `'dot'` |
| size       | 直径（px）                                   | `number`                                          | `10`（`ongoing` 为 `14`） |
