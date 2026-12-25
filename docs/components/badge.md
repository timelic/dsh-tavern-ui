---
title: Badge 徽标
order: 3
group:
  title: 信息展示
  order: 5
---

# Badge 徽标

只读短标签。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <UI.Stack>
      <UI.Inline>
        <UI.Badge>本局</UI.Badge>
        <UI.Badge tone="solid">当前预设</UI.Badge>
        <UI.Badge tone="neutral">海岸</UI.Badge>
        <UI.Badge tone="quiet">已归档</UI.Badge>
      </UI.Inline>
      <UI.Inline>
        <UI.Badge tone="success">已启用</UI.Badge>
        <UI.Badge tone="info">常驻</UI.Badge>
        <UI.Badge tone="warning">待配置</UI.Badge>
        <UI.Badge tone="danger">加载失败</UI.Badge>
      </UI.Inline>
    </UI.Stack>
  )
}
```

## 参数

tone 默认 outline，也可选 success、warning、danger 等。
