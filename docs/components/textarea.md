---
title: Textarea 多行输入
order: 3
group:
  title: 表单输入
  order: 2
---

# Textarea 多行输入

用于世界书正文、开场白与角色设定等多行文本编辑。沿用 DSH 输入框规范（0.5px 描边、`--dsw-radius-md` 圆角、聚焦切换品牌描边色、内缩滚动条与触屏端 16px 字号），保留原生 `onChange`（`ChangeEvent<HTMLTextAreaElement>`）事件与 `<Field>` 关联，并支持 `autoSize` 自动增高与 `showCount` 字数统计。

## 校验与字数统计

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [text, set] = React.useState('防波堤上的灯塔每晚十点熄灭。')
  const id = React.useId()
  const empty = !text.trim()
  return (
    <UI.Stack gap={8}>
      <label htmlFor={id}>世界书内容</label>
      <UI.Textarea
        id={id}
        value={text}
        placeholder="写下这个世界的规则…"
        maxLength={120}
        required
        aria-invalid={empty}
        aria-describedby={id + '-note'}
        onChange={(e) => set(e.target.value)}
      />
      <small id={id + '-note'}>{empty ? '请填写正文，不能只输入空格。' : text.length + ' / 120'}</small>
    </UI.Stack>
  )
}
```

## 自动增高与内置计数

参照 DSH `TaskManagerPage` 指令框：开启 `autoSize` 随内容自动扩展高度并在到达上限后滚动，配合 `showCount` 展示右对齐等宽字数。

```tsx
import React from 'react'
import { Stack, Textarea } from '@dsh-tavern/ui'

export default function Demo() {
  const [draft, setDraft] = React.useState('夜航客轮只在周五开往北岸，港口停航时守塔人会在西窗挂起一盏蓝灯。')
  return (
    <Stack gap={8}>
      <Textarea
        aria-label="开场白草稿"
        autoSize
        showCount
        maxLength={200}
        value={draft}
        placeholder="输入开场白…"
        onChange={(e) => setDraft(e.target.value)}
      />
    </Stack>
  )
}
```

## 只读与禁用态

```tsx
import React from 'react'
import { Stack, Textarea } from '@dsh-tavern/ui'

export default () => (
  <Stack gap={12}>
    <Textarea
      aria-label="只读提示词模板"
      rows={3}
      readOnly
      value="角色设定由当前人物卡提供，可复制参考，不能在此直接修改。"
    />
    <Textarea aria-label="已禁用正文" rows={2} disabled placeholder="启用世界书后可编辑正文…" />
  </Stack>
)
```

## API

| 参数         | 说明                                                          | 类型                                      | 默认值  |
| ------------ | ------------------------------------------------------------- | ----------------------------------------- | ------- |
| rows         | 初始可见行数                                                  | `number`                                  | `4`     |
| autoSize     | 随内容自动增高（基于 `field-sizing: content`）                | `boolean`                                 | `false` |
| showCount    | 在底部右侧显示等宽字符计数                                    | `boolean`                                 | `false` |
| error        | 错误态快捷属性（同步设置 `aria-invalid` / `data-invalid`）    | `boolean`                                 | `false` |
| onChange     | 原生输入变化事件回调（保留 `ChangeEvent<HTMLTextAreaElement>`） | `ChangeEventHandler<HTMLTextAreaElement>` | —       |
| readOnly     | 只读模式（浅灰底、可复制）                                    | `boolean`                                 | `false` |
| disabled     | 禁用输入（在 `<Field disabled>` 内自动继承）                  | `boolean`                                 | `false` |
| ...rest      | 透传原生 `<textarea>` 属性与 `ref`（公开类型 `TextareaProps`） | `TextareaHTMLAttributes<HTMLTextAreaElement>` | —   |
