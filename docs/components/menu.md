---
title: Menu 下拉菜单
order: 1
group:
  title: 菜单与浮层
  order: 3
---

# Menu 下拉菜单

用于排序、切换视图或执行操作。按 Esc 关闭菜单并返回触发按钮。设置项中的单选字段请使用 [Select 下拉选择](/components/select)。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [open, setOpen] = React.useState(false)
  const [order, setOrder] = React.useState('正序')
  const names = ['林舟', '简宁', '许遥']
  if (order === '倒序') names.reverse()
  if (order === '按名称') names.sort((a, b) => a.localeCompare(b, 'zh'))
  return (
    <UI.Stack>
      <UI.Inline>
        <UI.Menu
          autoFocus
          anchor={
            <UI.Button aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
              排序 · {order} <UI.Icon name="down" />
            </UI.Button>
          }
          open={open}
          onClose={() => setOpen(false)}
          items={['正序', '倒序', '按名称'].map((label) => ({ id: label, label }))}
          selectedId={order}
          onSelect={(id) => {
            setOrder(id)
            setOpen(false)
          }}
        />
      </UI.Inline>
      <UI.Inline>
        {names.map((name, index) => (
          <UI.Card key={name} padding="sm">
            {index + 1} · {name}
          </UI.Card>
        ))}
      </UI.Inline>
    </UI.Stack>
  )
}
```

## 参数

open、anchor、onClose 必填。items 提供选项，selectedId 标记当前项，onSelect 接收选项 id。side 默认 bottom。
