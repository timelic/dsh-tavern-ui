---
title: SearchInput 搜索框
order: 2
group:
  title: 表单输入
  order: 2
---

# SearchInput 搜索框

搜索只影响当前列表，可用系统清除按钮。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [query, set] = React.useState('')
  const names = ['林舟 · 夜航来信', '许遥 · 雪山电台', '简宁 · 雨巷书店'].filter((name) =>
    name.includes(query.trim()),
  )
  const [selected, pick] = React.useState('')
  return (
    <UI.Stack gap={8}>
      <UI.SearchInput label="搜索人物卡" value={query} onChange={(e) => set(e.target.value)} />
      <div role="status">找到 {names.length} 张人物卡</div>
      {names.map((name) => (
        <UI.ListItem key={name} title={name} aria-pressed={selected === name} onClick={() => pick(name)}>
          {selected === name && <UI.Icon name="check" />}
        </UI.ListItem>
      ))}
      {!names.length && (
        <UI.EmptyState
          status="empty"
          title="没有匹配的人物卡"
          minHeight={140}
          action={
            <UI.Button variant="outline" onClick={() => set('')}>
              清空搜索
            </UI.Button>
          }
        />
      )}
    </UI.Stack>
  )
}
```

## 参数

label 必填，默认同时用作 placeholder。支持 Input 的值和事件。
