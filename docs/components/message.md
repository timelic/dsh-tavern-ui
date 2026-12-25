---
title: Message 全局提示
order: 6
group:
  title: 状态反馈
  order: 6
---

# Message 全局提示

直接共享 SeekBuddy DSH 扩展 `MessageProvider` 与 `useMessage`：采用与 DSH `Toast` 一致的顶部浮层视觉，支持命令式调用（`success` / `info` / `warning` / `error` / `loading`）、多条堆叠、按 `key` 原地更新（如加载中 → 成功）与自动关闭。

## 命令式触发与状态更新

```tsx
import React from 'react'
import { Button, Inline, MessageProvider, useMessage } from '@dsh-tavern/ui'

function Triggers() {
  const message = useMessage()
  return (
    <Inline gap={8}>
      <Button size="sm" variant="outline" onClick={() => message.success('人物卡已同步到当前会话')}>
        成功提示
      </Button>
      <Button size="sm" variant="outline" onClick={() => message.warning('上下文接近 85% 上限')}>
        警告提示
      </Button>
      <Button size="sm" variant="outline" onClick={() => message.error('导入失败：JSON 格式无效')}>
        错误提示
      </Button>
      <Button
        size="sm"
        variant="primary"
        onClick={() => {
          message.open({ key: 'sync', type: 'loading', content: '正在整理世界书…', duration: 0 })
          window.setTimeout(() => {
            message.open({ key: 'sync', type: 'success', content: '世界书整理完成', duration: 2 })
          }, 900)
        }}
      >
        加载后更新
      </Button>
    </Inline>
  )
}

export default function Demo() {
  return (
    <MessageProvider>
      <Triggers />
    </MessageProvider>
  )
}
```

## API

| 参数 / 方法 | 说明                                                         | 类型                                               | 默认值 |
| ----------- | ------------------------------------------------------------ | -------------------------------------------------- | ------ |
| top         | 距离视口顶部的偏移量（px）                                   | `number`                                           | `120`  |
| maxCount    | 同时显示的最大条数，超出时自动关闭最早一条                   | `number`                                           | `3`    |
| useMessage  | 返回 `{ open, success, info, warning, error, loading, destroy }` | `() => MessageApi`                            | —      |
