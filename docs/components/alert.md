---
title: Alert 提示
order: 10
group:
  title: 酒馆组件
  order: 10
---

# Alert 提示

成功用普通播报，紧急失败使用 error。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return <UI.Alert>设置已保存</UI.Alert>
}
```

## 参数

tone 默认 info，error 使用 alert 角色。
