---
title: Spinner 加载
order: 10
group:
  title: 社区扩展
  order: 10
---

# Spinner 加载

长任务给出明确的活动描述。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return <UI.Spinner label="正在读取" />
}
```

## 参数

size 默认 sm，tone 默认 inherit，传 label 后成为 status。
