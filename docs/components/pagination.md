---
title: Pagination 分页
order: 8
group:
  title: 布局与分组
  order: 4
---

# Pagination 分页

直接共享 SeekBuddy DSH 扩展 `Pagination`（及纯函数 `pageItems`）：适合人物卡库、世界书与预设目录等长列表分页，默认单页自动隐藏（`hideOnSinglePage`），支持前后 5 页快跳、总数统计与极简模式。

## 标准分页与总数统计

```tsx
import React from 'react'
import { Pagination, Text } from '@dsh-tavern/ui'

export default function Demo() {
  const [page, setPage] = React.useState(2)
  return (
    <Pagination
      current={page}
      total={96}
      pageSize={8}
      onChange={(p) => setPage(p)}
      showTotal={(total, [from, to]) => (
        <Text variant="caption" tone="tertiary" tabular>
          第 {from}–{to} 张 · 共 {total} 张人物卡
        </Text>
      )}
      labels={{
        navigation: '人物卡分页',
        previous: '上一页',
        next: '下一页',
        page: (p) => `第 ${p} 页`,
        jumpPrevious: '向前 5 页',
        jumpNext: '向后 5 页',
      }}
    />
  )
}
```

## 窄屏极简模式（simple）

```tsx
import React from 'react'
import { Pagination } from '@dsh-tavern/ui'

export default function Demo() {
  const [page, setPage] = React.useState(1)
  return (
    <Pagination
      simple
      current={page}
      total={40}
      pageSize={10}
      onChange={(p) => setPage(p)}
      labels={{
        navigation: '极简分页',
        previous: '上一页',
        next: '下一页',
        page: (p) => `第 ${p} 页`,
        jumpPrevious: '向前 5 页',
        jumpNext: '向后 5 页',
      }}
    />
  )
}
```

## API

| 参数             | 说明                                 | 类型                                             | 默认值 |
| ---------------- | ------------------------------------ | ------------------------------------------------ | ------ |
| current          | 受控当前页（从 1 开始）              | `number`                                         | —      |
| defaultCurrent   | 非受控初始页                         | `number`                                         | `1`    |
| pageSize         | 每页条数                             | `number`                                         | `10`   |
| total            | 总条目数                             | `number`                                         | 必填   |
| onChange         | 页码变化回调                         | `(page: number, pageSize: number) => void`       | —      |
| showTotal        | 左侧范围与总数渲染                   | `(total: number, range: [number, number]) => ReactNode` | — |
| simple           | 极简「上一页 / 当前 / 总页 / 下一页」| `boolean`                                        | `false`|
| showLessItems    | 窄容器下将中间窗口从 5 缩减为 3      | `boolean`                                        | `false`|
| hideOnSinglePage | 只有一页时自动隐藏                   | `boolean`                                        | `true` |
| labels           | 本地化无障碍文案                     | `PaginationLabels`                               | 必填   |
