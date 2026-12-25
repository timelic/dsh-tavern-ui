---
title: Switch 开关
order: 6
group:
  title: 表单输入
  order: 2
---

# Switch 开关

即时生效的布尔设置。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [on, set] = React.useState(false)
  const [auto, remember] = React.useState(true)
  return (
    <UI.Section title="记忆">
      <UI.SettingRow title="启用记忆" description="仅影响本局对话">
        <UI.Switch label="启用记忆" checked={on} onChange={set} />
      </UI.SettingRow>
      <UI.SettingRow title="自动整理" description={on ? '回合结束时整理记忆' : '需先启用记忆'}>
        <UI.Switch label="自动整理" checked={auto} onChange={remember} disabled={!on} />
      </UI.SettingRow>
    </UI.Section>
  )
}
```

## 参数

受控 checked、onChange(boolean)、label 必填，disabled 默认 false。
