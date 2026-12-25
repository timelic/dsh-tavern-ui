---
title: RiskConfirmation 风险确认
order: 7
group:
  title: 菜单与浮层
  order: 3
---

# RiskConfirmation 风险确认

直接共享 DSH 原生 `RiskConfirmation`：面向不可逆清空、覆盖导入或权限提升等高风险场景，在警告弹窗内要求用户显式勾选风险告知复选框后，主确认按钮才可点击。普通删除请使用 [Dialog](/components/dialog)。

## 清空本地存档确认

```tsx
import React from 'react'
import { Alert, Button, RiskConfirmation, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  const [open, setOpen] = React.useState(false)
  const [ack, setAck] = React.useState(false)
  const [result, setResult] = React.useState('')

  return (
    <Stack gap={12}>
      <Button
        variant="outline"
        danger
        onClick={() => {
          setAck(false)
          setOpen(true)
        }}
      >
        清空全部本地存档…
      </Button>
      {result && <Alert tone="warning">{result}</Alert>}
      <RiskConfirmation
        open={open}
        title="清空全部本地存档？"
        description="此操作将删除所有未导出的会话记录与世界书草稿，且无法通过撤销恢复。"
        acknowledgeLabel="我已了解风险，确认清空本地预览存档"
        cancelLabel="取消"
        closeLabel="关闭"
        confirmLabel="永久清空"
        acknowledged={ack}
        onAcknowledgedChange={setAck}
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false)
          setResult('已通过风险确认（示例环境未删除任何真实数据）')
        }}
      />
    </Stack>
  )
}
```

## 覆盖导入世界书确认

```tsx
import React from 'react'
import { Button, RiskConfirmation, Stack, Text } from '@dsh-tavern/ui'

export default function Demo() {
  const [open, setOpen] = React.useState(false)
  const [ack, setAck] = React.useState(false)
  const [done, setDone] = React.useState(false)

  return (
    <Stack gap={8}>
      <Button
        variant="outline"
        size="sm"
        onClick={() => {
          setAck(false)
          setOpen(true)
        }}
      >
        覆盖现有世界书…
      </Button>
      {done && (
        <Text variant="caption" tone="success">
          已确认覆盖导入
        </Text>
      )}
      <RiskConfirmation
        open={open}
        title="覆盖当前「渡口手记」？"
        description="导入的 JSON 包含 12 条同名条目，覆盖后本地尚未导出的修改将会丢失。"
        acknowledgeLabel="确认覆盖本地 12 条已有条目"
        cancelLabel="保留本地"
        closeLabel="关闭"
        confirmLabel="覆盖导入"
        acknowledged={ack}
        onAcknowledgedChange={setAck}
        onCancel={() => setOpen(false)}
        onConfirm={() => {
          setOpen(false)
          setDone(true)
        }}
      />
    </Stack>
  )
}
```

## API

| 参数                 | 说明                       | 类型                        | 默认值  |
| -------------------- | -------------------------- | --------------------------- | ------- |
| open                 | 是否打开弹窗               | `boolean`                   | 必填    |
| title                | 警告弹窗标题               | `string`                    | 必填    |
| description          | 风险后果说明               | `string`                    | 必填    |
| acknowledgeLabel     | 风险勾选复选框标签         | `string`                    | 必填    |
| acknowledged         | 是否已勾选确认             | `boolean`                   | 必填    |
| onAcknowledgedChange | 勾选状态切换回调           | `(checked: boolean) => void`| 必填    |
| cancelLabel          | 取消按钮文案               | `string`                    | 必填    |
| closeLabel           | 右上角关闭按钮无障碍标签   | `string`                    | 必填    |
| confirmLabel         | 主确认按钮文案             | `string`                    | 必填    |
| onCancel             | 取消或关闭回调             | `() => void`                | 必填    |
| onConfirm            | 确认执行回调               | `() => void`                | 必填    |
| disabled             | 禁用交互（如提交中）       | `boolean`                   | `false` |
