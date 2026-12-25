---
title: MasterDetail 主从布局
order: 11
group:
  title: 布局与分组
  order: 4
---

# MasterDetail 主从布局

`MasterDetail` 在宽容器并排展示列表和详情，在窄容器按 `hasDetail` 切换。

```tsx
import React from 'react'
import { EmptyState, ListItem, MasterDetail, SubpageHeader } from '@dsh-tavern/ui'

export default function Demo() {
  const [selected, setSelected] = React.useState(false)
  return <MasterDetail hasDetail={selected}
    master={<ListItem title="灯塔守则" onClick={() => setSelected(true)} />}
    detail={<SubpageHeader parent="世界书" title="灯塔守则" onBack={() => setSelected(false)} />}
    emptyDetail={<EmptyState title="选择一个条目" />} />
}
```
