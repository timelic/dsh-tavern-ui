---
title: Tooltip 文字提示
order: 3
group:
  title: 菜单与浮层
  order: 3
---

# Tooltip 文字提示

悬停或键盘聚焦时显示说明。`side` 指定首选方向，`delayMs` 可设置显示延迟。

```tsx
import React from 'react'
import { Button, Inline, Tooltip } from '@dsh-tavern/ui'

export default () => <Inline gap={12}>
  <Tooltip label="保存当前世界书" side="top"><Button>保存</Button></Tooltip>
  <Tooltip label="编辑条目" side="right"><Button variant="outline">编辑</Button></Tooltip>
</Inline>
```
