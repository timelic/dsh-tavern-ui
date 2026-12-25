---
title: Text 排版文字
order: 7
group:
  title: 信息展示
  order: 5
---

# Text 排版文字

使用 `--dsh-ui-*` 语义令牌的排版原语，用于正文、标题、辅助说明和行内代码。

## 字阶与语义色

```tsx
import React from 'react'
import { Inline, Stack, Text } from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <Stack gap={8}>
      <Text variant="display">display · 24px 展示标题</Text>
      <Text variant="title">title · 20px 页面主标题</Text>
      <Text variant="heading">heading · 16px 弹窗与区块标题</Text>
      <Text variant="bodyStrong">bodyStrong · 14px 列表项与卡片标题</Text>
      <Text variant="body" tone="secondary">
        body · 14px 正文与表单标签
      </Text>
      <Text variant="secondary" tone="secondary">
        secondary · 13px 菜单项与次级正文
      </Text>
      <Text variant="caption" tone="tertiary">
        caption · 12px 设置项说明与辅助提示
      </Text>
      <Inline gap={8}>
        <Text variant="captionStrong" tone="accent">accent</Text>
        <Text variant="captionStrong" tone="success">success</Text>
        <Text variant="captionStrong" tone="warning">warning</Text>
        <Text variant="captionStrong" tone="error">error</Text>
        <Text variant="code">--dsh-ui-fs-sm</Text>
      </Inline>
    </Stack>
  )
}
```

## 等宽数字与单行截断

```tsx
import React from 'react'
import { Card, Stack, Text } from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <Card padding="md" style={{ maxWidth: 280 }}>
      <Stack gap={8}>
        <Text variant="bodyStrong" truncate>
          林舟 · 夜航来信（防波堤灯塔与北岸客轮长标题截断测试）
        </Text>
        <Text variant="caption" tone="tertiary" tabular>
          上下文占用：6,420 / 32,768 tokens · 第 12 回合
        </Text>
      </Stack>
    </Card>
  )
}
```

## API

| 参数      | 说明                           | 类型                                                                                                                        | 默认值      |
| --------- | ------------------------------ | --------------------------------------------------------------------------------------------------------------------------- | ----------- |
| variant   | DSH 字阶变体                   | `'display' \| 'title' \| 'heading' \| 'body' \| 'bodyStrong' \| 'secondary' \| 'secondaryStrong' \| 'caption' \| 'captionStrong' \| 'micro' \| 'code'` | `'body'`    |
| tone      | 语义文字色                     | `'primary' \| 'secondary' \| 'tertiary' \| 'caption' \| 'accent' \| 'success' \| 'warning' \| 'error'`                      | `'primary'` |
| as        | 渲染的 HTML 标签               | `'span' \| 'p' \| 'div' \| 'h1' \| 'h2' \| 'h3' \| 'h4' \| 'label' \| 'small' \| 'code'`                                    | `'span'`    |
| truncate  | 单行溢出省略                   | `boolean`                                                                                                                   | `false`     |
| tabular   | 启用等宽数字（`tabular-nums`） | `boolean`                                                                                                                   | `false`     |
| className | 额外样式类名                   | `string`                                                                                                                    | —           |
