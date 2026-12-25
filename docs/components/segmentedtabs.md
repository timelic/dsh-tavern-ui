---
title: SegmentedTabs 分段标签
order: 7
group:
  title: 布局与分组
  order: 4
---

# SegmentedTabs 分段标签

直接共享 DSH 原生 `SegmentedTabs`：等宽分段配合平滑滑动指示块（外层 R16 / 内缩 4px / R12 分段，严格遵循 DSH 圆角规范），支持方向键与 `Home`/`End` 导航。

## 标准与紧凑尺寸

```tsx
import React from 'react'
import { SegmentedTabs, Stack, Text } from '@dsh-tavern/ui'

export default function Demo() {
  const [view, setView] = React.useState<'overview' | 'lore' | 'tools'>('overview')
  const [compact, setCompact] = React.useState<'prompt' | 'regex'>('prompt')

  return (
    <Stack gap={16}>
      <SegmentedTabs
        label="人物卡详情视图"
        value={view}
        onChange={setView}
        items={[
          { value: 'overview', label: '人物概览', id: 'st-overview', panelId: 'st-panel' },
          { value: 'lore', label: '世界书', id: 'st-lore', panelId: 'st-panel' },
          { value: 'tools', label: '前台工具', id: 'st-tools', panelId: 'st-panel' },
        ]}
      />
      <Text id="st-panel" variant="secondary" tone="secondary">
        当前选中：{view === 'overview' ? '人物概览' : view === 'lore' ? '世界书' : '前台工具'}
      </Text>
      <SegmentedTabs
        label="脚本子面板"
        size="sm"
        value={compact}
        onChange={setCompact}
        items={[
          { value: 'prompt', label: '系统提示词', id: 'st-prompt', panelId: 'st-sub' },
          { value: 'regex', label: '正则替换', id: 'st-regex', panelId: 'st-sub' },
        ]}
      />
    </Stack>
  )
}
```

## API

| 参数      | 说明                                                     | 类型                       | 默认值 |
| --------- | -------------------------------------------------------- | -------------------------- | ------ |
| items     | 非空分段数组（`value`、`label`、`id`、`panelId`）        | `readonly SegmentedTab[]`  | 必填   |
| value     | 当前选中值                                               | `T`                        | 必填   |
| onChange  | 切换回调                                                 | `(value: T) => void`       | 必填   |
| label     | 无障碍名称                                               | `string`                   | 必填   |
| size      | `'md'`（高 42px）或 `'sm'`（高 34px）                    | `'sm' \| 'md'`             | `'md'` |
| className | 布局类名                                                 | `string`                   | —      |
