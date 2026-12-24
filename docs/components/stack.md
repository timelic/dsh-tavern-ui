---
title: Stack 纵向排列
order: 10
group:
  title: 酒馆组件
  order: 10
---

# Stack 纵向排列

按阅读顺序垂直排列。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <UI.Stack gap={8} padding={12}>
      <span>全部</span>
      <span>收藏</span>
    </UI.Stack>
  )
}
```

## 参数

gap 默认 12，padding 默认 0。可选 0、4、8、12、16、20、24、32。
