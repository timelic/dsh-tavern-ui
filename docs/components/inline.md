---
title: Inline 横向排列
order: 2
group:
  title: 布局与分组
  order: 4
---

# Inline 横向排列

紧凑工具栏，窄屏允许换行。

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
          size="sm"
          variant={tags.includes(tag) ? 'primary' : 'outline'}
          aria-pressed={tags.includes(tag)}
          onClick={() => set(tags.includes(tag) ? tags.filter((t) => t !== tag) : [...tags, tag])}
        >
          {tag}
        </UI.Button>
      ))}
    </UI.Inline>
  )
}
```

## 参数

gap 默认 8，padding 默认 0。可选 0、4、8、12、16、20、24、32。
