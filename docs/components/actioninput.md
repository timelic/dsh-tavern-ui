---
title: ActionInput 输入动作条
order: 11
group:
  title: 表单输入
  order: 2
---

# ActionInput 输入动作条

常驻输入框 + 同行等高主动作按钮组合（如输入插件地址并安装、输入提供商 ID 并添加）。自动处理 32px（`md`）/ 28px（`sm`）对齐、回车提交与空值禁用，替代各页面手写拼接。

> 若需要“默认折叠成 `+ 添加` 按钮、点击后展开输入”，请使用 [InlineAdd](/components/inlineadd)。

## 基础用法

```tsx
import React from 'react'
import { ActionInput, Stack, Text } from '@dsh-tavern/ui'

export default function Demo() {
  const [items, setItems] = React.useState<string[]>(['north', 'west'])
  return (
    <Stack gap={10}>
      <ActionInput
        placeholder="输入上游提供商 ID（如 creekside）"
        actionLabel="添加"
        clearOnAction
        onAction={(val) => setItems((prev) => (prev.includes(val) ? prev : [...prev, val]))}
      />
      <Text variant="caption" tone="secondary">
        已添加：{items.join(' · ')}
      </Text>
    </Stack>
  )
}
```
