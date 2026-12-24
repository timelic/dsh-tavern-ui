---
title: Switch 开关
order: 10
group:
  title: 基础控件
  order: 10
---

# Switch 开关

即时生效的布尔设置。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [on, setOn] = React.useState(false)
  return <UI.Switch checked={on} onChange={setOn} label="启用" />
}
```

## 参数

受控 checked、onChange(boolean)、label 必填，disabled 默认 false。
