---
title: StateDot 状态点
order: 5
group:
  title: 状态反馈
  order: 6
---

# StateDot 状态点

在模型、任务或连接旁标识状态。状态点本身对读屏器隐藏，旁边应提供文字说明。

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

## 参数

`state` 必填，`size` 指定直径。进度步骤可使用 `appearance="step"`。
