---
title: AnimatedRows 列表动效
order: 9
group:
  title: 布局与分组
  order: 4
---

# AnimatedRows 列表动效

直接共享 DSH 原生 `AnimatedRows`：基于 React Commit 前后快照的 FLIP 位移动画容器（位移 200ms、进出场淡变 100ms）。仅在列表内产生指针或键盘交互后才触发，首次加载与视图切换（`resetKey` 变化）直接落位，并自动遵循减少动态效果偏好。

## 世界书条目排序与增删动画

```tsx
import React from 'react'
import { AnimatedRows, Badge, Button, Inline, ListItem, Stack } from '@dsh-tavern/ui'

type Entry = { id: string; title: string; tag: string }

const initial: Entry[] = [
  { id: 'lighthouse', title: '防波堤灯塔', tag: '常驻' },
  { id: 'ferry', title: '夜航客轮班次', tag: '关键词' },
  { id: 'archive', title: '旧城档案馆', tag: '关键词' },
]

export default function Demo() {
  const [rows, setRows] = React.useState(initial)
  const [seq, setSeq] = React.useState(1)

  function moveTop(id: string) {
    setRows((list) => {
      const target = list.find((item) => item.id === id)
      return target ? [target, ...list.filter((item) => item.id !== id)] : list
    })
  }

  function addRow() {
    setSeq((n) => n + 1)
    setRows((list) => [{ id: `new-${seq}`, title: `新增设定 #${seq}`, tag: '草稿' }, ...list])
  }

  function removeRow(id: string) {
    setRows((list) => list.filter((item) => item.id !== id))
  }

  return (
    <Stack gap={12}>
      <Inline gap={8}>
        <Button size="sm" variant="outline" onClick={addRow}>
          插入条目
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setRows(initial)}>
          恢复默认
        </Button>
      </Inline>
      <div style={{ position: 'relative' }}>
        <AnimatedRows
          className="animated-list"
          role="list"
          label="世界书条目"
          rowKeys={rows.map((r) => r.id)}
          ready
          resetKey="worldbook-demo"
        >
          {rows.map((row) => (
            <div key={row.id} data-row-key={row.id} role="listitem" style={{ marginBottom: 4 }}>
              <ListItem title={row.title} onClick={() => moveTop(row.id)}>
                <Inline gap={6}>
                  <Badge tone="neutral">{row.tag}</Badge>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation()
                      removeRow(row.id)
                    }}
                  >
                    移除
                  </Button>
                </Inline>
              </ListItem>
            </div>
          ))}
        </AnimatedRows>
      </div>
    </Stack>
  )
}
```

## API

| 参数      | 说明                                             | 类型                | 默认值 |
| --------- | ------------------------------------------------ | ------------------- | ------ |
| rowKeys   | 按 DOM 顺序排列的唯一键数组（与 `data-row-key` 一致） | `readonly string[]` | 必填   |
| ready     | 列表数据就绪后再开启动画                         | `boolean`           | 必填   |
| resetKey  | 切换视图或筛选条件时更新该值以跳过位移动画       | `string`            | 必填   |
| className | 列表容器类名                                     | `string`            | 必填   |
| role      | 可选 ARIA 角色（如 `'list'`）                    | `AriaRole`          | —      |
| label     | 列表无障碍名称                                   | `string`            | —      |
