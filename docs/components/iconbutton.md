---
title: IconButton 图标按钮
order: 2
group:
  title: 按钮与图标
  order: 1
---

# IconButton 图标按钮

为纯图标动作提供读屏名称。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [editing, set] = React.useState(false)
  const [name, rename] = React.useState('夜航来信')
  const [draft, change] = React.useState(name)
  return (
    <UI.Inline>
      {editing ? (
        <>
          <UI.Input aria-label="人物卡名称" value={draft} onChange={(e) => change(e.target.value)} />
          <UI.IconButton
            name="check"
            label="确认修改"
            disabled={!draft.trim()}
            onClick={() => {
              rename(draft.trim())
              set(false)
            }}
          />
          <UI.IconButton name="close" label="取消修改" onClick={() => set(false)} />
        </>
      ) : (
        <>
          {name}
          <UI.IconButton
            name="edit"
            label="编辑"
            onClick={() => {
              change(name)
              set(true)
            }}
          />
        </>
      )}
    </UI.Inline>
  )
}
```

## 参数

name 与 label 必填，继承 Button 的尺寸、禁用和加载属性。
