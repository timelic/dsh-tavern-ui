---
title: Dropdown 操作菜单
order: 5
group:
  title: 菜单与浮层
  order: 3
---

# Dropdown 操作菜单

按钮触发的操作列表。选择后默认收起。下面的工具开关允许连续选择，按 Esc 或点击外部结束。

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
          <Badge key={name} tone="info">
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

聚焦后按 ↓ 打开菜单。没有可执行项时，触发按钮自动禁用。

## 选用建议

- `selectedId` 标记当前排序，`selectedIds` 标记多个已启用项。业务层用 `onSelect(id)` 更新状态。
- 自定义触发器、搜索或手动控制展开时用 [Menu](/components/menu)。
- 表单单选用 [Select](/components/select)。需要放入输入框或开关时用 [Popover](/components/popover)。
