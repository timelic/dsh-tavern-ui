---
title: Toolbar 工具栏
order: 10
group:
  title: 布局与分组
  order: 4
---

# Toolbar 工具栏

`Toolbar` 统一排列搜索框、标题与右侧辅助动作。搜索页推荐单行 `<Toolbar wrap={false} leading={<SearchInput />} trailing={...} />`，右侧图标按钮默认无边框 `ghost`。

```tsx
import React from 'react'
import { Button, IconButton, SearchInput, Stack, Toolbar } from '@dsh-tavern/ui'

export default () => (
  <Stack gap={12}>
    <Toolbar leading={<strong>世界书</strong>} trailing={<Button variant="primary" size="sm">新建</Button>} />
    <Toolbar
      wrap={false}
      leading={<SearchInput label="搜索条目" placeholder="搜索条目" />}
      trailing={
        <>
          <IconButton name="filter" label="筛选" />
          <IconButton name="refresh" label="刷新" />
        </>
      }
    />
  </Stack>
)
```
