---
title: QuotePreview 引用预览
order: 12
group:
  title: 信息展示
  order: 5
---

# QuotePreview 引用预览

直接共享 DSH 原生 `QuotePreview`：在输入框草稿或已发送消息中以单行省略样式展示引用摘录，悬停或聚焦时自动展开可滚动的完整引文气泡，传入 `removal` 后显示移除按钮。

## 输入草稿中的可移除引用

```tsx
import React from 'react'
import { Button, QuotePreview, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  const [visible, setVisible] = React.useState(true)

  return (
    <Stack gap={10}>
      {visible ? (
        <QuotePreview
          text="「别站在防波堤外侧，十点一过灯塔就会熄灯，下一班客轮要等到周五。」"
          summary={{
            label: '引用 · 第 6 回合',
            title: '林舟 · 夜航来信',
            detail: '悬停查看完整引文',
            body: '别站在防波堤外侧，十点一过灯塔就会熄灯，下一班客轮要等到周五。',
          }}
          removal={{ label: '移除引用', onRemove: () => setVisible(false) }}
        />
      ) : (
        <Button size="sm" variant="outline" onClick={() => setVisible(true)} style={{ alignSelf: 'flex-start' }}>
          恢复引用条
        </Button>
      )}
    </Stack>
  )
}
```

## 已发送消息中的只读引用

```tsx
import React from 'react'
import { QuotePreview } from '@dsh-tavern/ui'

export default function Demo() {
  return <QuotePreview text="防波堤上的灯塔每晚十点准时熄灭，海雾浓重时客轮会改停南岸旧码头。" />
}
```

## API

| 参数    | 说明                                                   | 类型                  | 默认值 |
| ------- | ------------------------------------------------------ | --------------------- | ------ |
| text    | 原始引用文本（未提供 `summary` 时单行展示并气泡全文）  | `string`              | 必填   |
| summary | 结构化摘要 `{ label, title, detail?, body }`           | `QuoteSummary`        | —      |
| removal | 可编辑草稿的移除配置 `{ label, onRemove }`             | `QuotePreviewRemoval` | —      |
