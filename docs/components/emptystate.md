---
title: EmptyState 空状态
order: 3
group:
  title: 状态反馈
  order: 6
---

# EmptyState 空状态

说明原因，并在可恢复时给出下一步。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [failed, set] = React.useState(true)
  return failed ? (
    <UI.EmptyState
      status="error"
      title="人物卡加载失败"
      description="连接中断，重试后会重新读取列表。"
      retryLabel="重试"
      onRetry={() => set(false)}
    />
  ) : (
    <UI.EmptyState
      status="empty"
      title="暂无人物卡"
      description="已连接，当前收藏夹中还没有人物卡。"
      action={
        <UI.Button variant="outline" onClick={() => set(true)}>
          模拟连接失败
        </UI.Button>
      }
    />
  )
}
```

## 参数

status 和 title 必填。minHeight 默认 240，bordered 默认 true。错误可配 onRetry 与 retryLabel。
