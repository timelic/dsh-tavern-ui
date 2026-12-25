---
title: Toolbar 工具栏
order: 10
group:
  title: 布局与分组
  order: 4
---

# Toolbar 工具栏

`Toolbar` 排列操作；`FilterBar` 为搜索、筛选和操作提供独立区域。

```tsx
import React from 'react'
import { Button, FilterBar, SearchInput, Stack, Toolbar } from '@dsh-tavern/ui'

export default () => <Stack gap={12}>
  <Toolbar leading={<strong>世界书</strong>} trailing={<Button>新建</Button>} />
  <FilterBar search={<SearchInput label="搜索条目" placeholder="搜索条目" />} />
</Stack>
```
