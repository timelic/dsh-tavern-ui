---
title: Menu 下拉菜单
order: 1
group:
  title: 菜单与浮层
  order: 3
---

# Menu 下拉菜单

直接导出 DSH 原生 `Menu`（采用 `MenuSurface` 磨砂材质、CSS Anchor 定位、方向键导航与 Esc 焦点归还）。常规命令按钮可直接用 [Dropdown](/components/dropdown)，设置项单选用 [Select](/components/select)。

## 排序与选中标记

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
          portal
          autoFocus
          anchor={
            <UI.Button variant="outline" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
              排序 · {order} <UI.Icon name="down" size={14} />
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

## 分组、图标、快捷键与危险项

支持 `type: 'label'` 分组标题、`type: 'separator'` 0.5px 细线、`icon`、`shortcut`、`submenu` 子菜单与 `danger` 危险条目。

```tsx
import React from 'react'
import { Button, Icon, Menu, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  const [open, setOpen] = React.useState(false)
  const [last, setLast] = React.useState('点击按钮体验完整 DSH 菜单')
  return (
    <Stack gap={8}>
      <div>
        <Menu
          portal
          autoFocus
          open={open}
          onClose={() => setOpen(false)}
          onSelect={(id) => {
            setLast('执行操作：' + id)
            setOpen(false)
          }}
          items={[
            { type: 'label', id: 'g-edit', text: '人物卡操作' },
            { id: '编辑', label: '编辑设定', icon: <Icon name="edit" size={14} />, shortcut: { keys: ['⌘', 'E'] } },
            { id: '复制', label: '复制人物卡', icon: <Icon name="copy" size={14} />, shortcut: { keys: ['⌘', 'D'] } },
            {
              id: 'export',
              label: '导出为',
              submenu: [
                { id: '导出 PNG', label: 'PNG 角色卡' },
                { id: '导出 JSON', label: 'JSON 配置' },
              ],
            },
            { type: 'separator', id: 'sep-1' },
            { id: '删除', label: '删除人物卡', icon: <Icon name="trash" size={14} />, danger: true },
          ]}
          anchor={
            <Button variant="outline" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
              更多操作 <Icon name="down" size={14} />
            </Button>
          }
        />
      </div>
      <small role="status">{last}</small>
    </Stack>
  )
}
```

## 可搜索的长菜单

配合 DSH `Menu` 内置的 `search` 与 `maxVisibleRows`，适合模型选择、世界书绑定等长列表场景。

```tsx
import React from 'react'
import { Button, Icon, Menu } from '@dsh-tavern/ui'

const models = [
  'deepseek-chat',
  'deepseek-reasoner',
  'claude-sonnet-4',
  'gpt-4.1',
  'gemini-2.5-pro',
  'qwen3-235b',
  'llama-4-maverick',
]

export default function Demo() {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState('')
  const [model, setModel] = React.useState(models[0])
  const filtered = models
    .filter((m) => m.toLowerCase().includes(query.trim().toLowerCase()))
    .map((m) => ({ id: m, label: m }))
  return (
    <Menu
      portal
      open={open}
      onClose={() => {
        setOpen(false)
        setQuery('')
      }}
      items={filtered}
      selectedId={model}
      maxVisibleRows={5}
      search={{
        label: '搜索模型',
        clearLabel: '清除',
        value: query,
        onChange: setQuery,
        emptyMessage: '没有匹配的模型',
      }}
      onSelect={(id) => {
        setModel(id)
        setOpen(false)
        setQuery('')
      }}
      anchor={
        <Button variant="outline" aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
          模型：{model} <Icon name="down" size={14} />
        </Button>
      }
    />
  )
}
```

## API

| 参数           | 说明                                       | 类型                                     | 默认值    |
| -------------- | ------------------------------------------ | ---------------------------------------- | --------- |
| open           | 是否展开（受控）                           | `boolean`                                | 必填      |
| anchor         | 触发器元素                                 | `ReactNode`                              | 必填      |
| onClose        | 外部点击、Esc 或失焦关闭回调               | `() => void`                             | 必填      |
| items          | 菜单条目、分隔线、分组标题与子菜单         | `readonly MenuEntry[]`                   | —         |
| selectedId     | 单选已选中项 `id`                          | `string`                                 | —         |
| selectedIds    | 多选已选中项 `id` 列表                     | `readonly string[]`                      | —         |
| onSelect       | 激活菜单项回调                             | `(id: string) => void`                   | —         |
| portal         | 是否通过 Portal 渲染到 `body`（防裁剪）    | `boolean`                                | `false`   |
| autoFocus      | 展开时是否自动聚焦首项                     | `boolean`                                | `false`   |
| align / side   | 对齐边（`start`/`end`）与展开方向          | `'start' \| 'end'` / `'bottom' \| 'top' \| 'right'` | `'start'` / `'bottom'` |
| search         | 内置顶部搜索框配置                         | `{ label, value, onChange, emptyMessage?, clearLabel? }` | — |
| maxVisibleRows | 限制滚动视口最大可见行数                   | `number`                                 | —         |
| dense / compact | 紧凑行高（30px）/ 迷你尺寸（24px）        | `boolean`                                | `false`   |
