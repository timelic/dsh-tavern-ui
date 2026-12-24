---
title: Grid 网格
order: 10
group:
  title: 酒馆组件
  order: 10
---

# Grid 网格

按可用宽度自动调整列数。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <UI.Grid gap={8} padding={12}>
      <span>全部</span>
      <span>收藏</span>
    </UI.Grid>
  )
}
```

## 参数

gap 默认 12，padding 默认 0。可选 0、4、8、12、16、20、24、32。min 默认 160px。
