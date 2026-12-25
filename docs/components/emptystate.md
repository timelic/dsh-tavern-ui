---
title: EmptyState 空状态
order: 3
group:
  title: 状态反馈
  order: 6
---

# EmptyState 空状态

使用空状态提示没有内容，并可提供后续操作。加载和错误状态可使用 Skeleton 和 FailureNotice。

```tsx
import React from 'react'
import { Button, EmptyState } from '@dsh-tavern/ui'

export default function Demo() {
  const [created, setCreated] = React.useState(false)
  return created ? <p>已创建人物卡</p> : (
    <EmptyState icon="user" title="暂无人物卡" description="创建第一张人物卡。"
      action={<Button onClick={() => setCreated(true)}>创建人物卡</Button>} />
  )
}
```

`EmptyState` 接受 `title`、`description`、`icon`、`action` 和 `compact`。
