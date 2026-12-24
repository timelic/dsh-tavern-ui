---
title: Section 分组
order: 10
group:
  title: 酒馆组件
  order: 10
---

# Section 分组

一组相关设置使用一个标题。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <UI.Section title="玩法" description="仅本局">
      <UI.SettingRow title="玩家称呼" />
    </UI.Section>
  )
}
```

## 参数

title 必填，description 和 children 默认空。
