---
title: Checkbox 勾选框
order: 5
group:
  title: 表单输入
  order: 2
---

# Checkbox 勾选框

批量操作前标记一个资源。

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

## 参数

`checked`、`onChange(boolean)` 和可见文字 `label` 必填。`indeterminate` 表示部分选中，`disabled` 禁止修改。
