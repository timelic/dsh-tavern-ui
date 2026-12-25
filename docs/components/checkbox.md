---
title: Checkbox 勾选框
order: 5
group:
  title: 表单输入
  order: 2
---

# Checkbox 勾选框

直接导出 DSH 原生 `Checkbox`，保留原生输入语义、半选状态（`indeterminate`）与键盘焦点规范。常用于批量操作前勾选资源或浮层多选筛选。

## 全选与半选

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const names = ['林舟', '许遥', '简宁']
  const [picked, set] = React.useState(['林舟'])
  return (
    <UI.Stack>
      <UI.Checkbox
        label={`全选（${picked.length} / ${names.length}）`}
        checked={picked.length === names.length}
        indeterminate={picked.length > 0 && picked.length < names.length}
        onChange={(on) => set(on ? names : [])}
      />
      <UI.Divider />
      <UI.Inline gap={16}>
        {names.map((name) => (
          <UI.Checkbox
            key={name}
            label={name}
            checked={picked.includes(name)}
            onChange={(on) => set(on ? [...picked, name] : picked.filter((n) => n !== name))}
          />
        ))}
      </UI.Inline>
    </UI.Stack>
  )
}
```

## 禁用与纵向选项

```tsx
import React from 'react'
import { Checkbox, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  const [exportLore, setExportLore] = React.useState(false)
  const [exportMemory, setExportMemory] = React.useState(false)
  return (
    <Stack gap={8}>
      <Checkbox label="包含绑定的世界书" checked={exportLore} onChange={setExportLore} />
      <Checkbox label="包含长期记忆摘要" checked={exportMemory} onChange={setExportMemory} />
      <Checkbox label="包含云端日志（离线不可用）" checked={false} disabled onChange={() => {}} />
    </Stack>
  )
}
```

## API

| 参数           | 说明                                         | 类型                         | 默认值  |
| -------------- | -------------------------------------------- | ---------------------------- | ------- |
| label          | 可见标签文案（必填）                         | `string`                     | 必填    |
| checked        | 是否选中                                     | `boolean`                    | 必填    |
| onChange       | 选中状态变化回调                             | `(checked: boolean) => void` | 必填    |
| indeterminate  | 部分选中（半选横杠）状态                     | `boolean`                    | `false` |
| disabled       | 禁用状态                                     | `boolean`                    | `false` |
| modalAutofocus | 在 `Dialog` 内打开时自动设为初始焦点         | `boolean`                    | `false` |
