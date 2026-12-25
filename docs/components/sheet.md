---
title: Sheet 抽屉
order: 10
group:
  title: 菜单与浮层
  order: 3
---

# Sheet 抽屉

`Sheet` 从底部或侧边显示内容，使用 `open` 和 `onClose` 控制展开。

```tsx
import React from 'react'
import { Button, Sheet } from '@dsh-tavern/ui'

export default function Demo() {
  const [open, setOpen] = React.useState(false)
  return <><Button onClick={() => setOpen(true)}>打开设置</Button>
    <Sheet open={open} onClose={() => setOpen(false)} side="bottom" title="设置">抽屉内容</Sheet>
  </>
}
```

`side` 支持 `bottom`、`left` 和 `right`；可通过 `description` 和 `footer` 添加说明与操作。
