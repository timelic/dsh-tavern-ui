---
title: Avatar 头像
order: 14
group:
  title: 信息展示
  order: 5
---

# Avatar 头像

借鉴 Radix / Base UI `Avatar`：用于人物卡立绘缩略图、玩家人设头像与群聊成员标识。图片缺省或加载失败时自动平滑降级为首字或自定义图标，支持五档尺寸与圆形 / 圆角方形两种形态。

## 尺寸、形态与降级回退

```tsx
import React from 'react'
import { Avatar, Icon, Inline, Stack, Text } from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <Stack gap={16}>
      <Inline gap={12}>
        <Avatar name="林舟" size="xs" />
        <Avatar name="许遥" size="sm" />
        <Avatar name="简宁" size="md" />
        <Avatar name="Alex Mercer" size="lg" />
        <Avatar name="渡口守灯人" size="xl" shape="rounded" />
      </Inline>

      <Inline gap={12}>
        <Avatar
          name="损坏图片自动降级"
          src="/non-existent-portrait.png"
          shape="rounded"
        />
        <Avatar
          name="系统助手"
          fallback={<Icon name="sparkle" size={16} />}
        />
        <Text variant="caption" tone="tertiary">
          图片加载失败时自动回退为首字或自定义图标
        </Text>
      </Inline>
    </Stack>
  )
}
```

## API

| 参数     | 说明                                     | 类型                                       | 默认值     |
| -------- | ---------------------------------------- | ------------------------------------------ | ---------- |
| name     | 角色/用户名称（用于 `alt` 与默认首字）   | `string`                                   | 必填       |
| src      | 图片地址                                 | `string`                                   | —          |
| fallback | 无图或加载失败时的自定义占位节点         | `ReactNode`                                | 首字提取   |
| size     | 尺寸档位（22 / 28 / 36 / 48 / 64px）     | `'xs' \| 'sm' \| 'md' \| 'lg' \| 'xl'`     | `'md'`     |
| shape    | 轮廓形态（正圆 / 圆角方形）              | `'circle' \| 'rounded'`                    | `'circle'` |
| bordered | 是否显示 `0.5px` 发丝线描边              | `boolean`                                  | `true`     |
