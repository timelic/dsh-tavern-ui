---
title: Grid 网格
order: 3
group:
  title: 布局与分组
  order: 4
---

# Grid 网格

按可用宽度自动调整列数。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [min, set] = React.useState('120')
  return (
    <UI.Stack>
      <UI.SettingRow title="最小列宽">
        <UI.Select
          aria-label="最小列宽"
          value={min}
          onChange={set}
          options={['120', '160', '240'].map((id) => ({ id, label: id + ' px' }))}
        />
      </UI.SettingRow>
      <UI.Grid gap={12} min={Number(min)}>
        {['夜航来信', '星图', '雨巷书店', '雪山电台', '渡口', '海岛假期'].map((name) => (
          <UI.Card padding="sm" key={name}>
            {name}
          </UI.Card>
        ))}
      </UI.Grid>
    </UI.Stack>
  )
}
```

## 参数

gap 默认 12，padding 默认 0。可选 0、4、8、12、16、20、24、32。min 默认 160px。
