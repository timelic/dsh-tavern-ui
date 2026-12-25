---
title: Spinner 加载
order: 2
group:
  title: 状态反馈
  order: 6
---

# Spinner 加载

长任务给出明确的活动描述。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <UI.Stack gap={20}>
      <UI.Inline>
        <UI.Spinner label="正在读取人物卡" />
        正在读取人物卡…
      </UI.Inline>
      <UI.Inline>
        <UI.Spinner size="md" tone="page" label="正在载入世界书" />
        正在载入世界书…
      </UI.Inline>
    </UI.Stack>
  )
}
```

## 参数

size 默认 sm，tone 默认 inherit，传 label 后成为 status。
