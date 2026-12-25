---
title: StatusBadge 状态胶囊
order: 9
group:
  title: 信息展示
  order: 5
---

# StatusBadge 状态胶囊

直接共享 SeekBuddy DSH 扩展 `StatusBadge`：将上游 `Pill` 与 `StateDot` 组合为只读状态胶囊，提供 5 种固定语义色，`progress` 态自带上游同相旋转加载环。

## 五种语义状态

```tsx
import React from 'react'
import { Inline, StatusBadge } from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <Inline gap={8}>
      <StatusBadge tone="success">已连接</StatusBadge>
      <StatusBadge tone="progress">同步中</StatusBadge>
      <StatusBadge tone="warning">配额紧张</StatusBadge>
      <StatusBadge tone="error">连接中断</StatusBadge>
      <StatusBadge tone="neutral">未启用</StatusBadge>
    </Inline>
  )
}
```

## 无圆点变体（dot=false）

当所在行左侧已经存在状态图标时，可关闭内置圆点避免视觉重复。

```tsx
import React from 'react'
import { Inline, StatusBadge } from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <Inline gap={8}>
      <StatusBadge tone="success" dot={false}>
        已就绪
      </StatusBadge>
      <StatusBadge tone="warning" dot={false}>
        待更新
      </StatusBadge>
      <StatusBadge tone="error" dot={false}>
        校验失败
      </StatusBadge>
    </Inline>
  )
}
```

## API

| 参数      | 说明                 | 类型                                                         | 默认值 |
| --------- | -------------------- | ------------------------------------------------------------ | ------ |
| tone      | 状态语义             | `'neutral' \| 'success' \| 'progress' \| 'warning' \| 'error'` | 必填   |
| dot       | 是否显示前导状态点   | `boolean`                                                    | `true` |
| children  | 状态文案             | `ReactNode`                                                  | 必填   |
| className | 布局类名             | `string`                                                     | —      |
