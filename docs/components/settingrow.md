---
title: SettingRow 设置项
order: 10
group:
  title: 酒馆组件
  order: 10
---

# SettingRow 设置项

左侧说明影响范围，右侧放一个控件。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <UI.SettingRow title="联网搜索" description="仅本局">
      <UI.Badge>本局</UI.Badge>
    </UI.SettingRow>
  )
}
```

## 参数

title 必填，description 和 children 默认空。
