---
title: Select 下拉选择
order: 10
group:
  title: 酒馆组件
  order: 10
---

# Select 下拉选择

互斥选项较多时使用系统选择器。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <UI.Select aria-label="排序">
      <option>正序</option>
      <option>倒序</option>
    </UI.Select>
  )
}
```

## 参数

原生 select 和 option，默认单选首项。
