---
title: Inline 横向排列
order: 10
group:
  title: 酒馆组件
  order: 10
---

# Inline 横向排列

紧凑工具栏，窄屏允许换行。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <UI.Inline gap={8} padding={12}>
      <span>全部</span>
      <span>收藏</span>
    </UI.Inline>
  )
}
```

## 参数

gap 默认 8，padding 默认 0。可选 0、4、8、12、16、20、24、32。
