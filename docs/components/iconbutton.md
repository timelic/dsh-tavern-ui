---
title: IconButton 图标按钮
order: 10
group:
  title: 酒馆组件
  order: 10
---

# IconButton 图标按钮

为纯图标动作提供读屏名称。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return <UI.IconButton name="edit" label="编辑" />
}
```

## 参数

name 与 label 必填，继承 Button 的尺寸、禁用和加载属性。
