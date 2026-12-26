---
title: SelectionBar 批量选择条
order: 11
group:
  title: 布局与分组
  order: 4
---

# SelectionBar 批量选择条

用于列表页批量操作状态栏：左侧统一展示已选计数与可选全选切换，右侧放置批量操作按钮与退出按钮。轻量平铺在工具栏下方，不额外套厚重卡片边框。

## 基础用法

```tsx
import React from 'react'
import { Button, SelectionBar, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  const [count, setCount] = React.useState(3)
  const total = 8
  return (
    <Stack gap={12}>
      <SelectionBar
        count={count}
        total={total}
        onToggleAll={() => setCount(count === total ? 0 : total)}
        onClear={() => setCount(0)}
      >
        <Button size="sm">导出</Button>
        <Button size="sm" variant="ghost" danger>
          删除
        </Button>
      </SelectionBar>
    </Stack>
  )
}
```
