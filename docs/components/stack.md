---
title: Stack 纵向排列
order: 1
group:
  title: 布局与分组
  order: 4
---

# Stack 纵向排列

按阅读顺序垂直排列。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [compact, set] = React.useState(false)
  return (
    <UI.Stack gap={compact ? 4 : 16}>
      <UI.SettingRow title="紧凑排列">
        <UI.Switch label="紧凑排列" checked={compact} onChange={set} />
      </UI.SettingRow>
      {['本局预设', '人物卡', '世界书'].map((title) => (
        <UI.Card key={title} padding="sm">
          {title}
        </UI.Card>
      ))}
    </UI.Stack>
  )
}
```

## 参数

gap 默认 12，padding 默认 0。可选 0、4、8、12、16、20、24、32。
