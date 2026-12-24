---
title: Textarea 多行输入
order: 10
group:
  title: 酒馆组件
  order: 10
---

# Textarea 多行输入

保留换行，把提交交给表单。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return <UI.Textarea aria-label="世界书内容" />
}
```

## 参数

原生 textarea 属性，rows 默认 4。
