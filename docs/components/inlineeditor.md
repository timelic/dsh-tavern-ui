---
title: InlineEditor 行内编辑
order: 8
group:
  title: 表单输入
  order: 2
---

# InlineEditor 行内编辑

直接共享 DSH 原生 `InlineEditor`：自动聚焦并随内容增高（最多六行后滚动），支持 `Enter` 保存、`Shift + Enter` 换行、`Esc` 取消，并内置中文输入法（IME）组合态保护。适合玩家短指令草稿、世界书备注与列表项快速改名。

## 点击切换行内编辑

```tsx
import React from 'react'
import { Button, Card, Icon, Inline, InlineEditor, Stack, Text } from '@dsh-tavern/ui'

export default function Demo() {
  const [editing, setEditing] = React.useState(false)
  const [value, setValue] = React.useState('防波堤上的灯塔每晚十点熄灭，客轮只在周五靠岸。')
  const [draft, setDraft] = React.useState(value)

  return (
    <Card padding="md">
      <Stack gap={10}>
        <Inline justify="space-between">
          <Text variant="secondaryStrong">场景备注</Text>
          {!editing && (
            <Button
              size="sm"
              variant="ghost"
              icon={<Icon name="edit" size={14} />}
              onClick={() => {
                setDraft(value)
                setEditing(true)
              }}
            >
              编辑
            </Button>
          )}
        </Inline>
        {editing ? (
          <Stack gap={6}>
            <InlineEditor
              label="编辑场景备注"
              value={draft}
              onChange={setDraft}
              onSave={() => {
                setValue(draft.trim() || value)
                setEditing(false)
              }}
              onCancel={() => setEditing(false)}
            />
            <Text variant="caption" tone="tertiary">
              Enter 保存 · Shift+Enter 换行 · Esc 取消
            </Text>
          </Stack>
        ) : (
          <Text variant="body" tone="secondary">
            {value}
          </Text>
        )}
      </Stack>
    </Card>
  )
}
```

## 短指令草稿

```tsx
import React from 'react'
import { Inline, InlineEditor, Stack, Text } from '@dsh-tavern/ui'

export default function Demo() {
  const [draft, setDraft] = React.useState('请先压低语气试探码头守卫')
  const [saved, setSaved] = React.useState('')

  return (
    <Stack gap={8}>
      <InlineEditor
        label="玩家行动草稿"
        value={draft}
        onChange={setDraft}
        onSave={() => setSaved(draft)}
        onCancel={() => setDraft('')}
      />
      <Inline justify="space-between">
        <Text variant="caption" tone="tertiary">
          {saved ? `已保存草稿：${saved}` : '按 Enter 保存当前草稿'}
        </Text>
      </Inline>
    </Stack>
  )
}
```

## API

| 参数      | 说明                           | 类型                      | 默认值 |
| --------- | ------------------------------ | ------------------------- | ------ |
| value     | 当前草稿文本                   | `string`                  | 必填   |
| label     | 无障碍名称（`aria-label`）     | `string`                  | 必填   |
| onChange  | 文本变化回调                   | `(value: string) => void` | 必填   |
| onSave    | 非输入法组合态按 `Enter` 触发  | `() => void`              | 必填   |
| onCancel  | 按 `Escape` 触发               | `() => void`              | 必填   |
| className | 外层样式类名                   | `string`                  | —      |
