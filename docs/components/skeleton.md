---
title: Skeleton 骨架屏
order: 10
group:
  title: 状态反馈
  order: 6
---

# Skeleton 骨架屏

提供原子 `Skeleton` 占位块与贴合酒馆真实页面几何的 `PanelSkeleton`（`rows` / `fields` / `tiles` / `line` 四种形态）。当加载时间超过 `elapsedDelayMs`（默认 2 秒）时，底部温和浮现「正在载入… N 秒」，自动遵循 `prefers-reduced-motion`。

## 按页面几何切换骨架形态

```tsx
import React from 'react'
import { PanelSkeleton, SegmentedControl, Stack, type PanelSkeletonShape } from '@dsh-tavern/ui'

export default function Demo() {
  const [shape, setShape] = React.useState<PanelSkeletonShape>('rows')

  return (
    <Stack gap={16}>
      <SegmentedControl
        aria-label="骨架形态"
        value={shape}
        onChange={(v) => setShape(v as PanelSkeletonShape)}
        options={[
          { value: 'rows', label: '列表 rows' },
          { value: 'fields', label: '设置 fields' },
          { value: 'tiles', label: '素材 tiles' },
        ]}
      />
      <PanelSkeleton shape={shape} lead={shape === 'rows'} count={shape === 'tiles' ? 6 : 4} />
    </Stack>
  )
}
```

## API

### PanelSkeleton

| 参数           | 说明                           | 类型                                  | 默认值       |
| -------------- | ------------------------------ | ------------------------------------- | ------------ |
| shape          | 骨架几何形态                   | `'rows' \| 'fields' \| 'tiles' \| 'line'` | `'rows'` |
| count          | 占位条目数量                   | `number`                              | 按形态自动   |
| lead           | `rows` 形态是否显示左侧缩略图  | `boolean`                             | `false`      |
| label          | 无障碍状态标签与读秒前缀文案   | `string`                              | `'正在载入…'`|
| elapsedDelayMs | 超过该毫秒数后显示已等待秒数（`0` 关闭） | `number`                    | `2000`       |
