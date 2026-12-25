---
title: Card 卡片
order: 1
group:
  title: 信息展示
  order: 5
---

# Card 卡片

直接导出 SeekBuddy DSH 扩展 `Card`（16px 圆角、`--dsw-elevation-panel` 投影与 0.5px 细描边）。人物卡列表使用 `as="article"`，设置分组使用带标题的 [Section](/components/section)。

## 基础卡片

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

## 内边距与可交互悬停

支持 `none`、`sm`（14px）与 `md`（16px）三种内边距；传入 `interactive` 增加与 DSH 插件卡片一致的悬停底色反馈。

```tsx
import React from 'react'
import { Badge, Card, Grid, Inline, Stack } from '@dsh-tavern/ui'

export default () => (
  <Grid gap={12} min={150}>
    <Card padding="sm" interactive>
      <Stack gap={4}>
        <Inline>
          <strong>夜航来信</strong>
          <Badge tone="info">interactive</Badge>
        </Inline>
        <span style={{ color: 'var(--dsw-alias-label-tertiary)', fontSize: 12 }}>padding="sm"（14px）</span>
      </Stack>
    </Card>
    <Card padding="md">
      <Stack gap={4}>
        <strong>渡口手记</strong>
        <span style={{ color: 'var(--dsw-alias-label-tertiary)', fontSize: 12 }}>padding="md"（16px）</span>
      </Stack>
    </Card>
  </Grid>
)
```

## API

| 参数        | 说明                                       | 类型                                       | 默认值  |
| ----------- | ------------------------------------------ | ------------------------------------------ | ------- |
| as          | 渲染的语义化 HTML 标签                     | `'div' \| 'section' \| 'article' \| 'li'`  | `'div'` |
| padding     | 内边距（`none` 0、`sm` 14px、`md` 16px）   | `'none' \| 'sm' \| 'md'`                   | `'md'`  |
| interactive | 是否添加悬停底色与指针样式（不含点击事件） | `boolean`                                  | `false` |
| ...rest     | 透传原生 HTML 属性                         | `HTMLAttributes<HTMLElement>`              | —       |
