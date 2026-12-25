---
title: PanelHeader 面板标题
order: 4
group:
  title: 信息展示
  order: 5
---

# PanelHeader 面板标题

右侧放当前面板的操作。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [editing, set] = React.useState(false)
  return (
    <UI.Stack>
      <UI.PanelHeader title="本局设置" description="仅在夜航来信中生效">
        <UI.Button size="sm" variant="outline" onClick={() => set(!editing)} aria-expanded={editing}>
          {editing ? '收起' : '展开'}
        </UI.Button>
      </UI.PanelHeader>
      {editing && (
        <UI.SettingRow title="本局预设">
          <UI.Select aria-label="本局预设" options={['默认', '叙事', '冒险']} />
        </UI.SettingRow>
      )}
    </UI.Stack>
  )
}
```

## 参数

title 必填，description 和 children 默认空。
