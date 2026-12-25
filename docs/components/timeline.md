---
title: Timeline 时间线
order: 13
group:
  title: 信息展示
  order: 5
---

# Timeline 时间线

直接共享 SeekBuddy DSH 扩展 `Timeline`：按日期或分组展示纵向运行记录，内置 `running`、`succeeded`、`failed`、`canceled` 四种状态标记，支持点击条目查看详情。适用于回合历史、后台记忆整理与资产导入日志。

## 按日期分组的操作记录

```tsx
import React from 'react'
import { Stack, Text, Timeline } from '@dsh-tavern/ui'

export default function Demo() {
  const [picked, setPicked] = React.useState('')

  return (
    <Stack gap={12}>
      <Timeline
        label="酒馆运行记录"
        statusLabels={{
          running: '进行中',
          succeeded: '已完成',
          failed: '失败',
          canceled: '已取消',
        }}
        groups={[
          {
            key: 'today',
            heading: '今天',
            items: [
              {
                key: '1',
                status: 'succeeded',
                title: '导入人物卡「林舟 · 夜航来信」',
                meta: ['14:20', '本地 PNG'],
                onSelect: () => setPicked('林舟 · 夜航来信（14:20 导入）'),
              },
              {
                key: '2',
                status: 'running',
                title: '自动整理长期记忆',
                meta: ['14:05', '后台模型'],
              },
              {
                key: '3',
                status: 'failed',
                title: '同步外部世界书',
                meta: ['13:50'],
                message: '网络超时，请稍后重试',
              },
              {
                key: '4',
                status: 'canceled',
                title: '批量导出存档',
                meta: ['13:12'],
              },
            ],
          },
        ]}
      />
      {picked && (
        <Text variant="caption" tone="tertiary">
          选中记录：{picked}
        </Text>
      )}
    </Stack>
  )
}
```

## API

| 参数         | 说明                                               | 类型                                     | 默认值 |
| ------------ | -------------------------------------------------- | ---------------------------------------- | ------ |
| label        | 时间线无障碍名称                                   | `string`                                 | 必填   |
| statusLabels | 四种状态（`running`/`succeeded`/`failed`/`canceled`）读屏文案 | `Record<TimelineStatus, string>` | 必填   |
| groups       | 分组数组 `{ key, heading?, items }`                | `readonly TimelineGroup[]`               | 必填   |
| className    | 额外类名                                           | `string`                                 | —      |
