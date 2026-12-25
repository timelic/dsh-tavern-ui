---
title: Inline 横向排列
order: 2
group:
  title: 布局与分组
  order: 4
---

# Inline 横向排列

水平排列按钮、徽标、胶囊筛选器或紧凑工具栏，窄屏自动折行。

## 胶囊筛选标签

搭配按钮实现多选标签筛选。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [tags, set] = React.useState(['日常', '海岸'])
  return (
    <UI.Inline gap={8}>
      {['日常', '海岸', '旅行', '冒险', '奇幻', '悬疑'].map((tag) => (
        <UI.Button
          key={tag}
          aria-pressed={tags.includes(tag)}
          variant={tags.includes(tag) ? "primary" : "secondary"}
          onClick={() => set(tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag])}
        >
          {tag}
        </UI.Button>
      ))}
    </UI.Inline>
  )
}
```

## 按钮与状态混排

```tsx
import React from 'react'
import { Badge, Button, Inline } from '@dsh-tavern/ui'

export default () => (
  <Inline gap={12}>
    <Inline gap={4}>
      <Badge tone="success" dot />
      <span>已连接</span>
    </Inline>
    <Badge tone="neutral">4 个条目</Badge>
    <Button variant="outline" size="sm">
      刷新
    </Button>
  </Inline>
)
```

## API

| 参数    | 说明                     | 类型                                          | 默认值 |
| ------- | ------------------------ | --------------------------------------------- | ------ |
| gap     | 横向与折行间距（px）     | `0 \| 4 \| 8 \| 12 \| 16 \| 20 \| 24 \| 32`   | `8`    |
| padding | 容器内边距（px）         | `0 \| 4 \| 8 \| 12 \| 16 \| 20 \| 24 \| 32`   | `0`    |
| ...rest | 透传原生 `<div>` 与 `ref` | `HTMLAttributes<HTMLDivElement>`              | —      |
