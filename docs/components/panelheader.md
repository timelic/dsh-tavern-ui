---
title: PanelHeader 面板标题
order: 10
group:
  title: 酒馆组件
  order: 10
---

# PanelHeader 面板标题

右侧放当前面板的操作。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <UI.PanelHeader title="本局设置" description="仅本局">
      <UI.Badge>本局</UI.Badge>
    </UI.PanelHeader>
  )
}
```

## 参数

title 必填，description 和 children 默认空。
