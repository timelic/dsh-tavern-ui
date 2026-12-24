---
title: Checkbox 勾选框
order: 5
group:
  title: 表单输入
  order: 2
---

# Checkbox 勾选框

批量操作前标记一个资源。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [on, setOn] = React.useState(false)
  return <UI.Checkbox checked={on} onChange={setOn} label="启用" />
}
```

## 参数

受控 checked、onChange(boolean)、label 必填，disabled 默认 false。
