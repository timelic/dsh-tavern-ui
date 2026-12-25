---
title: EmptyState 空状态
order: 3
group:
  title: 状态反馈
  order: 6
---

# EmptyState 空状态

直接导出 SeekBuddy DSH 扩展 `Empty`，统一覆盖 `loading`、`empty` 与 `error` 三种列表/面板占位态，并自带对应的 ARIA 实时区域语义。

## 错误重试与空列表

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [failed, set] = React.useState(true)
  return failed ? (
    <UI.EmptyState
      status="error"
      title="人物卡加载失败"
      description="连接中断，重试后会重新读取列表。"
      retryLabel="重试"
      onRetry={() => set(false)}
    />
  ) : (
    <UI.EmptyState
      status="empty"
      title="暂无人物卡"
      description="已连接，当前收藏夹中还没有人物卡。"
      action={
        <UI.Button variant="outline" onClick={() => set(true)}>
          模拟连接失败
        </UI.Button>
      }
    />
  )
}
```

## 加载中与无边框模式

放在已有容器或卡片内部时，设置 `bordered={false}` 去掉虚线外框。

```tsx
import React from 'react'
import { Card, EmptyState } from '@dsh-tavern/ui'

export default () => (
  <Card padding="none">
    <EmptyState
      status="loading"
      title="正在读取世界书条目"
      description="首次同步可能需要几秒钟。"
      minHeight={160}
      bordered={false}
    />
  </Card>
)
```

## API

| 参数        | 说明                                | 类型                               | 默认值  |
| ----------- | ----------------------------------- | ---------------------------------- | ------- |
| status      | 状态类型                            | `'loading' \| 'empty' \| 'error'`  | 必填    |
| title       | 主提示文案                          | `string`                           | 必填    |
| description | 辅助说明                            | `ReactNode`                        | —       |
| icon        | 自定义图标；传 `null` 隐藏图标      | `ReactNode \| null`                | 按状态  |
| action      | 自定义操作区                        | `ReactNode`                        | —       |
| retryLabel  | `error` 状态的重试按钮文案          | `string`                           | —       |
| onRetry     | `error` 状态的重试回调              | `() => void`                       | —       |
| minHeight   | 最小占位高度（防止列表切换跳动）    | `number \| string`                 | `240`   |
| bordered    | 是否显示虚线边框                    | `boolean`                          | `true`  |
