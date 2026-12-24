---
title: Menu 菜单
order: 10
group:
  title: 基础控件
  order: 10
---

# Menu 菜单

操作与选项菜单。Esc 回到锚点。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [open, set] = React.useState(false)
  return (
    <UI.Menu
      anchor={<UI.Button onClick={() => set(true)}>排序</UI.Button>}
      open={open}
      onClose={() => set(false)}
      items={[{ id: 'asc', label: '正序' }]}
      onSelect={() => set(false)}
    />
  )
}
```

## 参数

open、anchor、onClose 必填。items 默认空，onSelect 接收 id。side 默认 bottom。
