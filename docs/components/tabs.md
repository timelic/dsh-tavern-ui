---
title: Tabs 标签页
order: 6
group:
  title: 布局与分组
  order: 4
---

# Tabs 标签页

使用 `items` 定义标签及其内容，以 `value` 和 `onChange` 控制当前标签。

```tsx
import React from 'react'
import { Tabs } from '@dsh-tavern/ui'

export default function Demo() {
  const [active, setActive] = React.useState('all')
  return <Tabs label="人物卡视图" value={active} onChange={setActive} items={[
    { id: 'all', label: '全部', badge: 8, content: '全部人物卡' },
    { id: 'active', label: '进行中', badge: 3, content: '进行中的会话' },
    { id: 'archived', label: '已归档', content: '历史存档' },
  ]} />
}
```

标签项使用 `id`、`label`、`badge`、`content` 和可选的 `disabled`。`variant` 支持 `underline` 和 `pill`。
