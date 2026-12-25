---
title: Tooltip 文字提示
order: 3
group:
  title: 菜单与浮层
  order: 3
---

# Tooltip 文字提示

悬停或用 Tab 聚焦可以查看说明。点击按钮时，仍应能执行原本的操作。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [visible, set] = React.useState(false)
  return (
    <UI.Inline>
      <UI.Tooltip label={visible ? '隐藏人物卡标签' : '显示人物卡标签'} side="top">
        <UI.Button variant="outline" aria-pressed={visible} onClick={() => set(!visible)}>
          标签
        </UI.Button>
      </UI.Tooltip>
      {visible && (
        <>
          <UI.Badge>海岸</UI.Badge>
          <UI.Badge>日常</UI.Badge>
        </>
      )}
    </UI.Inline>
  )
}
```

## 参数

label 和可接收 ref 的单个子元素必填。side 默认 right，delayMs 默认 0。
