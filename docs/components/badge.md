---
title: Badge 徽标
order: 10
group:
  title: 基础控件
  order: 10
---

# Badge 徽标

只读短标签。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return <UI.Badge tone="success">常驻</UI.Badge>
}
```

## 参数

tone 默认 outline，也可选 success、warning、danger 等。
