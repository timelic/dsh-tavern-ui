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
import { Inline, ShortcutKeys, Stack, ListItem } from '@dsh-tavern/ui'

export default function Demo() {
  const [names, set] = React.useState(['灯塔', '客轮守则', '海边书店'])
  return (
    <Stack>
      <Inline>
        上移条目 <ShortcutKeys keys={['Alt', '+', '↑']} />
        下移条目 <ShortcutKeys keys={['Alt', '+', '↓']} />
      </Inline>
      {names.map((name, index) => (
        <ListItem
          key={name}
          title={name}
          description="点击置顶，或聚焦后用快捷键移动"
          aria-keyshortcuts="Alt+ArrowUp Alt+ArrowDown"
          onClick={() => set([name, ...names.filter((n) => n !== name)])}
          onKeyDown={(event) => {
            if (!event.altKey || !['ArrowUp', 'ArrowDown'].includes(event.key)) return
            event.preventDefault()
            const dest = index + (event.key === 'ArrowUp' ? -1 : 1)
            if (dest < 0 || dest >= names.length) return
            const next = names.slice()
            next.splice(index, 1)
            next.splice(dest, 0, name)
            set(next)
          }}
        >
          {index + 1}
        </ListItem>
      ))}
    </Stack>
  )
}
```

## 参数

`keys` 按显示顺序提供键名。默认使用 `plain`，在文字提示内可用 `variant="tooltip"`。
