---
title: Input 输入框
order: 10
group:
  title: 基础控件
  order: 10
---

# Input 输入框

单行编辑。失焦提交时保留输入法组合文本。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return <UI.Input aria-label="玩家称呼" defaultValue="阿舟" />
}
```

## 参数

原生 input 属性，可加 icon。默认空、可编辑。
