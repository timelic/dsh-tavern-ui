---
title: SubpageHeader 子页面标题
order: 9
group:
  title: 布局与分组
  order: 4
---

# SubpageHeader 子页面标题

```tsx
import React from 'react'
import { Badge, Button, SubpageHeader } from '@dsh-tavern/ui'

export default () => <SubpageHeader parent="世界书" title="灯塔守则" badge={<Badge>草稿</Badge>}
  onBack={() => {}} actions={<Button>保存</Button>} />
```

使用 `parent` 和 `onBack` 提供返回入口，`actions` 放置标题操作。
