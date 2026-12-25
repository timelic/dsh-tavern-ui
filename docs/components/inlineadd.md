---
title: InlineAdd 行内新建
order: 15
group:
  title: 表单输入
  order: 2
---

# InlineAdd 行内新建

虚线 `+` 按钮就地展开为行内输入框：回车或点击确认提交，`Esc` 取消且不误关外层弹窗，适合快速新增标签分组、角色服装、世界书分区等轻操作。

## 快速新增分组

```tsx
import React from 'react'
import { Badge, Inline, InlineAdd, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  const [groups, setGroups] = React.useState(['默认分组', '海边小镇'])

  return (
    <Stack gap={12}>
      <Inline gap={8}>
        {groups.map((name) => (
          <Badge key={name}>{name}</Badge>
        ))}
        <InlineAdd
          label="新建分组"
          placeholder="输入分组名…"
          onConfirm={(name) => {
            if (!groups.includes(name)) setGroups([...groups, name])
          }}
        />
      </Inline>
    </Stack>
  )
}
```

## API

| 参数        | 说明                                         | 类型                                               | 默认值  |
| ----------- | -------------------------------------------- | -------------------------------------------------- | ------- |
| label       | 按钮文案与输入框无障碍名称                   | `string`                                           | 必填    |
| placeholder | 输入框占位提示                               | `string`                                           | `label` |
| onConfirm   | 确认回调；返回 `false` 或 Promise 失败时保持展开 | `(value: string) => void \| boolean \| Promise<void \| boolean>` | 必填 |
| onCancel    | 取消回调                                     | `() => void`                                       | —       |
| maxLength   | 最大字符数                                   | `number`                                           | —       |
| busy        | 外部受控提交态                               | `boolean`                                          | `false` |
| disabled    | 禁用状态                                     | `boolean`                                          | `false` |
