---
title: ShortcutKeys 快捷键
order: 6
group:
  title: 信息展示
  order: 5
---

# ShortcutKeys 快捷键

直接导出 DSH 原生 `ShortcutKeys`，用于展示已绑定的快捷键。默认 `plain` 样式为无底色浅灰文字（适用于菜单与页面说明），`tooltip` 样式为深色气泡上的键帽块。

## 键盘排序列表

快捷键事件由页面处理，聚焦条目后按 `Alt + ↑` / `Alt + ↓` 调整顺序。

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

## 常用快捷键一览

```tsx
import React from 'react'
import { Section, SettingRow, ShortcutKeys } from '@dsh-tavern/ui'

export default () => (
  <Section title="编辑器快捷键">
    <SettingRow title="保存正文">
      <ShortcutKeys keys={['⌘', 'Enter']} />
    </SettingRow>
    <SettingRow title="取消当前编辑">
      <ShortcutKeys keys={['Esc']} />
    </SettingRow>
    <SettingRow title="全局搜索">
      <ShortcutKeys keys={['⌘', 'K']} />
    </SettingRow>
  </Section>
)
```

## API

| 参数    | 说明                                     | 类型                   | 默认值    |
| ------- | ---------------------------------------- | ---------------------- | --------- |
| keys    | 按显示顺序排列的键名数组                 | `readonly string[]`    | 必填      |
| variant | `'plain'` 无底色文字；`'tooltip'` 键帽块 | `'plain' \| 'tooltip'` | `'plain'` |
