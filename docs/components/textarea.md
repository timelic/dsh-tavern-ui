---
title: Textarea 多行输入
order: 3
group:
  title: 表单输入
  order: 2
---

# Textarea 多行输入

保留换行，把提交交给表单。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [text, set] = React.useState('防波堤上的灯塔每晚十点熄灭。')
  const id = React.useId()
  const empty = !text.trim()
  return (
    <UI.Stack gap={8}>
      <label htmlFor={id}>世界书内容</label>
      <UI.Textarea
        id={id}
        value={text}
        placeholder="写下这个世界的规则…"
        maxLength={120}
        required
        aria-invalid={empty}
        aria-describedby={id + '-note'}
        onChange={(e) => set(e.target.value)}
      />
      <small id={id + '-note'}>{empty ? '请填写正文，不能只输入空格。' : text.length + ' / 120'}</small>
    </UI.Stack>
  )
}
```

## 参数

支持原生 textarea 属性与 ref，`rows` 默认 4。使用 `aria-invalid` 标示错误，并通过 `aria-describedby` 关联原因。
