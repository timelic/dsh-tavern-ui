---
title: ListItem 列表项
order: 10
group:
  title: 酒馆组件
  order: 10
---

# ListItem 列表项

整行触发一个动作，内部避免嵌套按钮。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <UI.ListItem title="夜航来信" description="仅本局">
      <UI.Badge>本局</UI.Badge>
    </UI.ListItem>
  )
}
```

## 参数

title 必填，description 和 children 默认空。支持原生 button 属性，type 默认 button。
