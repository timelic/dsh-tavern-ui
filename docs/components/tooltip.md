---
title: Tooltip 文字提示
order: 10
group:
  title: 基础控件
  order: 10
---

# Tooltip 文字提示

补充说明应同时支持键盘聚焦。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <UI.Tooltip label="仅影响本局">
      <UI.Button>说明</UI.Button>
    </UI.Tooltip>
  )
}
```

## 参数

label 和可接收 ref 的单个子元素必填。side 默认 right，delayMs 默认 0。
