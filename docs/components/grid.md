---
title: Grid 网格
order: 3
group:
  title: 布局与分组
  order: 4
---

# Grid 网格

按容器可用宽度与 `min` 最小列宽自动计算列数，无需手写媒体查询。

## 自适应列宽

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

## 卡片信息栅格

```tsx
import React from 'react'
import { Badge, Card, Grid, Inline, Stack } from '@dsh-tavern/ui'

const items = [
  { name: '林舟', role: '灯塔管理员', tag: '海岸' },
  { name: '许遥', role: '电台主播', tag: '旅行' },
  { name: '简宁', role: '旧书店主', tag: '日常' },
]

export default () => (
  <Grid gap={12} min={150}>
    {items.map((item) => (
      <Card key={item.name} as="article" padding="sm">
        <Stack gap={4}>
          <Inline>
            <strong>{item.name}</strong>
            <Badge tone="neutral">{item.tag}</Badge>
          </Inline>
          <span style={{ color: 'var(--dsw-alias-label-tertiary)', fontSize: 12 }}>{item.role}</span>
        </Stack>
      </Card>
    ))}
  </Grid>
)
```

## API

| 参数    | 说明                     | 类型                                          | 默认值 |
| ------- | ------------------------ | --------------------------------------------- | ------ |
| min     | 单列最小宽度（px）       | `number`                                      | `160`  |
| gap     | 网格间距（px）           | `0 \| 4 \| 8 \| 12 \| 16 \| 20 \| 24 \| 32`   | `12`   |
| padding | 容器内边距（px）         | `0 \| 4 \| 8 \| 12 \| 16 \| 20 \| 24 \| 32`   | `0`    |
| ...rest | 透传原生 `<div>` 与 `ref` | `HTMLAttributes<HTMLDivElement>`              | —      |
