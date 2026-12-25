---
title: Popover 浮层
order: 2
group:
  title: 菜单与浮层
  order: 3
---

# Popover 浮层

轻量非模态编辑。由浏览器顶层处理 Esc 和外部点击。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [query, set] = React.useState('')
  return (
    <UI.Inline>
      <UI.Popover label="筛选">
        <UI.Stack>
          <UI.SearchInput label="标签" value={query} onChange={(e) => set(e.target.value)} />
          <UI.Button size="sm" disabled={!query} onClick={() => set('')}>
            重置筛选
          </UI.Button>
        </UI.Stack>
      </UI.Popover>
      {query.trim() && <UI.Badge>{query.trim()}</UI.Badge>}
    </UI.Inline>
  )
}
```

## 参数

`label` 必填。展开时聚焦首个可用控件，设置 `disabled` 会关闭浮层。需要浏览器支持 HTML Popover API。
