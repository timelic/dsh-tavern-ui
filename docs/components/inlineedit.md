---
title: InlineEdit 行内编辑
order: 8
group:
  title: 表单输入
  order: 2
---

# InlineEdit 行内编辑

`InlineEdit` 用于编辑短文本、数字或多行内容。`onCommit` 接收提交后的字符串。

```tsx
import React from 'react'
import { InlineEdit } from '@dsh-tavern/ui'

export default function Demo() {
  const [title, setTitle] = React.useState('灯塔小镇')
  return <InlineEdit label="名称" value={title} onCommit={setTitle}
    validate={value => value.trim() ? undefined : '请输入名称'} />
}
```

通过 `kind` 选择 `text`、`number` 或 `multiline`；`validate` 可返回错误信息。
