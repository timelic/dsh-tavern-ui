---
title: ShortcutKeys 快捷键
order: 6
group:
  title: 信息展示
  order: 5
---

# ShortcutKeys 快捷键

展示已绑定的按键。快捷键事件由页面处理，可在[世界书详情](/examples/book)中聚焦条目后试用。

```tsx
import React from 'react'
import { Inline, ShortcutKeys } from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <Inline>
      上移条目 <ShortcutKeys keys={['Alt', '+', '↑']} />
      下移条目 <ShortcutKeys keys={['Alt', '+', '↓']} />
    </Inline>
  )
}
```

## 参数

`keys` 按显示顺序提供键名。默认使用 `plain`，在文字提示内可用 `variant="tooltip"`。
