---
title: Dropdown 操作菜单
order: 5
group:
  title: 菜单与浮层
  order: 3
---

# Dropdown 操作菜单

带按钮触发器的命令菜单，底层复用 DSH `Button` 与 `Menu`。默认选择后自动收起；需要连续开关多项时传入 `selectedIds` 和 `closeOnSelect={false}`。聚焦后按 ↓ 打开菜单，无可用项时自动禁用。

## 多选开关菜单

```tsx
import React from 'react'
import { Dropdown, Inline, Badge } from '@dsh-tavern/ui'

export default function Demo() {
  const [enabled, setEnabled] = React.useState(['世界书'])
  return (
    <Inline>
      <Dropdown
        label={`工具 · ${enabled.length}`}
        items={['世界书', '人物卡', '记忆'].map((label) => ({ id: label, label }))}
        selectedIds={enabled}
        closeOnSelect={false}
        onSelect={(id) =>
          setEnabled((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
        }
      />
      {enabled.length ? (
        enabled.map((name) => (
          <Badge key={name} tone="accent">
            {name}
          </Badge>
        ))
      ) : (
        <span>未启用工具</span>
      )}
    </Inline>
  )
}
```

## 变体、尺寸与危险操作

```tsx
import React from 'react'
import { Dropdown, Icon, Inline, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  const [log, setLog] = React.useState('选择一个命令')
  return (
    <Stack gap={8}>
      <Inline>
        <Dropdown
          label="套用模板"
          variant="primary"
          size="sm"
          items={[
            { id: '叙事模板', label: '叙事 · 多项候选' },
            { id: '跑团模板', label: '跑团 · 启用骰子' },
          ]}
          onSelect={(id) => setLog('已套用：' + id)}
        />
        <Dropdown
          label="更多操作"
          iconOnly
          variant="ghost"
          size="sm"
          items={[
            { id: '复制', label: '复制设定', icon: <Icon name="copy" size={14} /> },
            { type: 'separator', id: 's1' },
            { id: '重置', label: '恢复默认', icon: <Icon name="trash" size={14} />, danger: true },
          ]}
          onSelect={(id) => setLog('已执行：' + id)}
        />
        <Dropdown label="无可用操作" size="sm" items={[{ id: 'x', label: '不可用', disabled: true }]} />
      </Inline>
      <small role="status">{log}</small>
    </Stack>
  )
}
```

## 选用建议

- `selectedId` 标记当前排序，`selectedIds` 标记多个已启用项。业务层用 `onSelect(id)` 更新状态。
- 卡片右上角或分组标题右侧的 `⋯` 菜单可传入 `iconOnly`，保留 `label` 作为无障碍 `aria-label`。
- 自定义触发器或手动控制展开时用 [Menu](/components/menu)；表单单选用 [Select](/components/select)；放入输入框或开关时用 [Popover](/components/popover)。

## API

| 参数          | 说明                                             | 类型                     | 默认值      |
| ------------- | ------------------------------------------------ | ------------------------ | ----------- |
| label         | 触发按钮文案（`iconOnly` 时作为无障碍名称）      | `string`                 | 必填        |
| items         | 菜单项、分隔线与分组标题                         | `readonly MenuEntry[]`   | —           |
| onSelect      | 选中某项回调                                     | `(id: string) => void`   | —           |
| selectedId    | 单选高亮项 `id`                                  | `string`                 | —           |
| selectedIds   | 多选高亮项 `id` 列表                             | `readonly string[]`      | —           |
| closeOnSelect | 选中后是否自动收起菜单                           | `boolean`                | `true`      |
| variant       | 触发按钮变体                                     | `ButtonProps['variant']` | `'outline'` |
| size          | 触发按钮尺寸                                     | `'md' \| 'sm'`           | `'md'`      |
| iconOnly      | 仅显示图标（默认 `⋯`）的方形按钮触发器           | `boolean`                | `false`     |
| showChevron   | 是否显示右侧下拉箭头（`iconOnly` 时忽略）        | `boolean`                | `true`      |
| align / side  | 菜单对齐边与展开方向                             | `'start' \| 'end'` / `'bottom' \| 'top' \| 'right'` | `'start'` / `'bottom'` |
| disabled      | 禁用按钮（无可用菜单项时自动禁用）               | `boolean`                | `false`     |
