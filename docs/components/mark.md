---
title: Mark 状态标记
order: 10
group:
  title: 信息展示
  order: 5
---

# Mark 状态标记

直接共享 SeekBuddy DSH 扩展 `Mark`：紧贴卡片标题或详情页标题基线的行内官方标识，内置 `Tooltip` 悬停/聚焦提示，不会撑高文字行框。适合标识官方预设、内置插件与认证角色卡。

## 卡片标题与详情页尺寸

```tsx
import React from 'react'
import { Inline, Mark, Stack, Text } from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <Stack gap={12}>
      <Inline gap={6}>
        <Text variant="bodyStrong">叙事预设 · 慢节奏对话</Text>
        <Mark kind="official" label="官方内置预设" size={16} />
      </Inline>
      <Inline gap={8}>
        <Text variant="title">DSH Tavern 舞台插件</Text>
        <Mark kind="official" label="官方插件" size={20} />
      </Inline>
    </Stack>
  )
}
```

## API

| 参数      | 说明                         | 类型                             | 默认值 |
| --------- | ---------------------------- | -------------------------------- | ------ |
| kind      | 标记种类                     | `'official'`                     | 必填   |
| label     | 无障碍名称与 Tooltip 提示文案 | `string`                         | 必填   |
| size      | 图标边长（px）               | `14 \| 16 \| 18 \| 20 \| 24`     | `16`   |
| tooltip   | 是否包裹悬停提示             | `boolean`                        | `true` |
| className | 额外类名                     | `string`                         | —      |
