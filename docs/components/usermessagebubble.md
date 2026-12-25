---
title: UserMessageBubble 消息气泡
order: 21
group:
  title: 信息展示
  order: 5
---

# UserMessageBubble 消息气泡

直接共享 DSH 原生 `UserMessageBubble`、`ReferenceChip` 与 `UserTextRun`：复用 DSH 对话界面的用户消息气泡材质（圆角、底色、内边距与换行规则），并可在消息正文内嵌可点击的引用胶囊（文件、技能、命令等）。

## 用户消息气泡与内嵌引用胶囊

```tsx
import React from 'react'
import { ReferenceChip, Stack, Text, UserMessageBubble, UserTextRun } from '@dsh-tavern/ui'

export default function Demo() {
  const [clicked, setClicked] = React.useState('')

  return (
    <Stack gap={10}>
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <UserMessageBubble style={{ maxWidth: 420 }}>
          <UserTextRun text="结合 " />
          <ReferenceChip
            appearance="file"
            label="渡口手记.json"
            title="点击查看渡口手记"
            onActivate={() => setClicked('渡口手记.json')}
          />
          <UserTextRun text=" 和 " />
          <ReferenceChip
            appearance="skill"
            label="慢节奏叙事"
            title="查看技能设定"
            onActivate={() => setClicked('慢节奏叙事')}
          />
          <UserTextRun text=" 续写下一回合，保持防波堤起雾的氛围。" />
        </UserMessageBubble>
      </div>
      {clicked && (
        <Text variant="caption" tone="tertiary">
          已点击引用胶囊：{clicked}
        </Text>
      )}
    </Stack>
  )
}
```

## API

| 组件 / 参数           | 说明                                         | 类型                                               | 默认值 |
| --------------------- | -------------------------------------------- | -------------------------------------------------- | ------ |
| `UserMessageBubble`   | 原生 `<div>` 属性透传的用户消息气泡容器      | `ComponentPropsWithoutRef<'div'>`                  | —      |
| `UserTextRun`         | 原样渲染的行内纯文本片段                     | `{ text: string }`                                 | 必填   |
| `ReferenceChip`       | 内嵌引用胶囊，传入 `onActivate` 时为可点击按钮 | `{ appearance, label, title, onActivate? }`      | 必填   |
