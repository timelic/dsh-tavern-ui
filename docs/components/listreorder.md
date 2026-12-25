---
title: useListReorder 列表排序
order: 8
group:
  title: 布局与分组
  order: 4
---

# useListReorder 列表排序

无第三方依赖的列表排序无头钩子：支持**鼠标拖拽**、**触屏长按 400ms 拖拽**、滚动容器边缘自动滚动，以及键盘 **`Alt + ↑ / ↓`** 无障碍重排。`ListItem` 已内置 `[data-dragging]` 与 `[data-drop="before" | "after"]` 视觉指示线，开箱即用。

## 拖拽或键盘重排世界书条目

```tsx
import React from 'react'
import { Icon, ListItem, ShortcutKeys, Stack, Text, reorderItems, useListReorder } from '@dsh-tavern/ui'

const INITIAL = [
  { id: 'ferry', title: '渡口时刻表', desc: '触发词：渡口、末班船' },
  { id: 'lighthouse', title: '灯塔守则', desc: '触发词：灯塔、雾钟' },
  { id: 'radio', title: '雪山气象电台', desc: '触发词：频段、暴雪' },
]

export default function Demo() {
  const [items, setItems] = React.useState(INITIAL)
  const { getRowProps } = useListReorder({
    ids: items.map((item) => item.id),
    onMove: (id, beforeId) => {
      setItems((prev) => reorderItems(prev, (item) => item.id, id, beforeId))
    },
  })

  return (
    <Stack gap={8}>
      <Text variant="caption" tone="tertiary">
        拖动条目或聚焦后按 <ShortcutKeys keys={['Alt', '↑']} /> / <ShortcutKeys keys={['Alt', '↓']} /> 调整顺序
      </Text>
      <div role="listbox" aria-label="世界书条目顺序" data-reorder-list>
        <Stack gap={4}>
          {items.map((item, idx) => (
            <ListItem
              key={item.id}
              title={`${idx + 1}. ${item.title}`}
              description={item.desc}
              leading={<Icon name="drag" size={14} />}
              {...getRowProps(item.id)}
            />
          ))}
        </Stack>
      </div>
    </Stack>
  )
}
```

## API

### `useListReorder({ ids, enabled, onMove })`

| 参数    | 说明                                               | 类型                                       | 默认值 |
| ------- | -------------------------------------------------- | ------------------------------------------ | ------ |
| ids     | 当前顺序的条目 ID 列表                             | `string[]`                                 | 必填   |
| enabled | 是否启用拖拽与键盘排序                             | `boolean`                                  | `true` |
| onMove  | 松手或按键后触发一次，`beforeId === null` 表示移到末尾 | `(id: string, beforeId: string \| null) => void` | 必填 |

返回值：`{ getRowProps(id), dragging, draggingId }`。同时导出纯函数 `reorderItems(list, getId, id, beforeId)` 用于不可变更新数组。
