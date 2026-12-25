---
title: Section 分组
order: 5
group:
  title: 布局与分组
  order: 4
---

# Section 分组

一组相关设置使用一个标题。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [enabled, toggle] = React.useState(true)
  return (
    <UI.Section title="玩法" description="只影响当前对话">
      <UI.SettingRow title="自动生成候选项">
        <UI.Switch label="自动生成候选项" checked={enabled} onChange={toggle} />
      </UI.SettingRow>
      <UI.SettingRow title="候选项数量">
        <UI.Select aria-label="候选项数量" options={['2 项', '4 项', '6 项']} disabled={!enabled} />
      </UI.SettingRow>
    </UI.Section>
  )
}
```

## 参数

title 必填，description 和 children 默认空。
