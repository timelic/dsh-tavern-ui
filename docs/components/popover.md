---
title: Popover 浮层
order: 10
group:
  title: 酒馆组件
  order: 10
---

# Popover 浮层

轻量非模态编辑。由浏览器顶层处理 Esc 和外部点击。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <UI.Popover label="筛选">
      <UI.SearchInput label="标签" />
    </UI.Popover>
  )
}
```

## 参数

label 必填，默认关闭。需支持 HTML Popover API。
