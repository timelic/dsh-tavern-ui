---
title: Card 卡片
order: 1
group:
  title: 信息展示
  order: 5
---

# Card 卡片

用卡片承载一组内容。人物卡列表使用 `article`，设置分组使用带标题的 [Section](/components/section)。

```tsx
import React from 'react'
import { Card, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <Card as="article" aria-label="角色摘要" padding="sm">
      <Stack gap={4}>
        <strong>林舟</strong>
        <span>海岸小镇的灯塔管理员</span>
      </Stack>
    </Card>
  )
}
```

## 参数

- `as` 支持 `div`（默认）、`section`、`article` 和 `li`。
- `padding` 支持 `md`（默认 16px）、`sm`（14px）和 `none`（0）。
- `interactive` 仅增加悬停反馈。需要操作时，在卡片内使用按钮或链接。
