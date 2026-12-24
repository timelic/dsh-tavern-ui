---
title: EmptyState 空状态
order: 10
group:
  title: 社区扩展
  order: 10
---

# EmptyState 空状态

说明原因，并在可恢复时给出下一步。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return <UI.EmptyState status="empty" title="暂无人物卡" />
}
```

## 参数

status 和 title 必填。minHeight 默认 240，bordered 默认 true。错误可配 onRetry 与 retryLabel。
