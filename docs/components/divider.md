---
title: Divider 分割线
order: 4
group:
  title: 布局与分组
  order: 4
---

# Divider 分割线

分隔同一级内容，避免连续使用。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <UI.Stack gap={12}>
      <strong>渡口手记</strong>
      <span>收录 5 个世界书条目</span>
      <UI.Divider />
      <UI.Inline>
        <UI.Badge tone="info">常驻</UI.Badge>夜航班次
      </UI.Inline>
    </UI.Stack>
  )
}
```

## 参数

无参数，使用原生 hr。
