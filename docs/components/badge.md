---
title: Badge 徽标
order: 3
group:
  title: 信息展示
  order: 5
---

# Badge 徽标

只读的语义状态标签，支持 `neutral`、`accent`、`success`、`warning` 和 `error` 色调。

```tsx
import React from 'react'
import { Badge, Inline } from '@dsh-tavern/ui'

export default () => <Inline gap={8}>
  <Badge>本局</Badge><Badge tone="accent">常驻</Badge>
  <Badge tone="success" dot>已启用</Badge><Badge tone="warning">待配置</Badge>
  <Badge tone="error">加载失败</Badge>
</Inline>
```

`size` 支持 `sm` 和 `md`，`dot` 可显示状态点。
