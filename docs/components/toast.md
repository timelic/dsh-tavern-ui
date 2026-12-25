---
title: Toast 轻提示
order: 4
group:
  title: 状态反馈
  order: 6
---

# Toast 轻提示

直接导出 DSH 原生 `Toast`，顶部居中瞬时横幅。保存、复制或删除完成后短暂提示结果，淡出后触发 `onDone` 由调用方卸载；需要持续保留的错误或警告请使用 [Alert](/components/alert)。

## 成功反馈

连续点击保存通过变更 `key` 重新计时。

```tsx
import React from 'react'
import { Button, Toast } from '@dsh-tavern/ui'

export default function Demo() {
  const [sequence, setSequence] = React.useState(0)
  return (
    <>
      <Button variant="outline" onClick={() => setSequence((n) => n + 1)}>
        保存设置
      </Button>
      {sequence > 0 && (
        <Toast key={sequence} text="设置已保存" tone="success" onDone={() => setSequence(0)} />
      )}
    </>
  )
}
```

## 带操作按钮与警告提示

对应 DSH `DeleteToast` 模式：删除等可撤销动作可在 `Toast` 中附带 `action`（如「撤销」）。

```tsx
import React from 'react'
import { Button, Inline, Stack, Toast } from '@dsh-tavern/ui'

export default function Demo() {
  const [notice, setNotice] = React.useState<{ seq: number; text: string; undo?: boolean }>({ seq: 0, text: '' })
  const [status, setStatus] = React.useState('点击按钮预览不同 Toast 样式')
  return (
    <Stack gap={8}>
      <Inline>
        <Button
          variant="outline"
          danger
          size="sm"
          onClick={() => {
            setStatus('已删除条目「客轮守则」')
            setNotice((n) => ({ seq: n.seq + 1, text: '已删除「客轮守则」', undo: true }))
          }}
        >
          删除并支持撤销
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            setStatus('触发警告提示')
            setNotice((n) => ({ seq: n.seq + 1, text: '未检测到本地世界书目录' }))
          }}
        >
          警告提示
        </Button>
      </Inline>
      <small role="status">{status}</small>
      {notice.text && (
        <Toast
          key={notice.seq}
          text={notice.text}
          action={
            notice.undo
              ? {
                  label: '撤销',
                  onClick: () => {
                    setStatus('已撤销删除，条目已恢复')
                    setNotice((n) => ({ ...n, text: '' }))
                  },
                }
              : undefined
          }
          onDone={() => setNotice((n) => ({ ...n, text: '' }))}
        />
      )}
    </Stack>
  )
}
```

## API

| 参数   | 说明                                     | 类型                                       | 默认值    |
| ------ | ---------------------------------------- | ------------------------------------------ | --------- |
| text   | 提示内容                                 | `string`                                   | 必填      |
| tone   | 图标语义（`'warning'` 琥珀色，`'success'` 绿色） | `'warning' \| 'success'`             | `'warning'` |
| holdMs | 停留时长（毫秒），之后淡出 1 秒          | `number`                                   | `3000`    |
| action | 可选内联操作按钮（如撤销）               | `{ label: string; onClick: () => void }`   | —         |
| icon   | 自定义前导图标                           | `ReactNode`                                | 按 `tone` |
| onDone | 淡出结束后回调，用于卸载节点             | `() => void`                               | —         |
