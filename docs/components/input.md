---
title: Input 输入框
order: 1
group:
  title: 表单输入
  order: 2
---

# Input 输入框

编辑玩家称呼，预览会随输入内容更新。清空后使用默认称呼。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [name, setName] = React.useState('阿舟')
  const id = React.useId()
  return (
    <UI.Stack gap={8}>
      <UI.SettingRow title="玩家称呼" description="用于替换开场白中的玩家名">
        <UI.Input
          aria-label="玩家称呼"
          value={name}
          maxLength={16}
          placeholder="输入称呼"
          onChange={(e) => setName(e.target.value)}
          aria-describedby={id}
        />
      </UI.SettingRow>
      <div id={id}>
        <UI.Alert>{name.trim() || '你'}，还赶得上最后一班船。</UI.Alert>
      </div>
      <UI.SettingRow title="角色名" description="由人物卡指定">
        <UI.Input aria-label="角色名" value="林舟" disabled />
      </UI.SettingRow>
    </UI.Stack>
  )
}
```

## 参数

原生 input 属性，可加 icon。默认空、可编辑。
