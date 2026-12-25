---
title: FailureNotice 失败重试提示
order: 9
group:
  title: 状态反馈
  order: 6
---

# FailureNotice 失败重试提示

同步自 DeepSeek Harness 0.4 `ui-primitives/FailureNotice` 与 `useRetryNotice`：用于局部查询失败、模型接口超时或资产读取异常。采用灰底中性条（`--dsw-alias-bg-module-platform`），保留已有页面数据，支持可展开诊断摘要与**按钮原位转圈重试**（不抖动宽度；再次失败时自动弹出单次 `Toast`）。

## 带诊断详情的原位重试

```tsx
import React from 'react'
import { Button, FailureNotice, Stack, Text, useRetryNotice } from '@dsh-tavern/ui'

export default function Demo() {
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState<string | undefined>('读取世界书「渡口手记」失败，请检查本地存储连接')
  const [attempt, setAttempt] = React.useState(1)

  const notice = useRetryNotice(error, loading, () => {
    setLoading(true)
    const next = attempt + 1
    setAttempt(next)
    window.setTimeout(() => {
      setLoading(false)
      // 第 2 次模拟再次失败（弹出 Toast），第 3 次恢复成功
      if (next >= 3) setError(undefined)
    }, 700)
  })

  if (!notice.message) {
    return (
      <Stack gap={10}>
        <Text variant="secondary" tone="success">
          已成功恢复读取（第 {attempt} 次尝试）。
        </Text>
        <Button
          size="sm"
          variant="outline"
          style={{ alignSelf: 'flex-start' }}
          onClick={() => {
            setAttempt(1)
            setError('读取世界书「渡口手记」失败，请检查本地存储连接')
          }}
        >
          重新模拟失败
        </Button>
      </Stack>
    )
  }

  return (
    <FailureNotice
      message={notice.message}
      retryLabel="重试"
      retryBusy={notice.retryBusy}
      retryFailed={notice.retryFailed}
      onRetry={notice.onRetry}
    >
      诊断码：ERR_ASSET_READ_TIMEOUT · 本地服务 127.0.0.1:6007 未在 3000ms 内响应（第 {attempt} 次尝试）
    </FailureNotice>
  )
}
```

## 简洁单行失败提示

```tsx
import React from 'react'
import { FailureNotice } from '@dsh-tavern/ui'

export default function Demo() {
  const [busy, setBusy] = React.useState(false)
  return (
    <FailureNotice
      message="拉取可用模型列表失败"
      retryLabel="重新拉取"
      retryBusy={busy}
      onRetry={() => {
        setBusy(true)
        window.setTimeout(() => setBusy(false), 600)
      }}
    />
  )
}
```

## API

| 参数          | 说明                                         | 类型                  | 默认值    |
| ------------- | -------------------------------------------- | --------------------- | --------- |
| message       | 简短的一句话错误说明（中文不超过两句不加句号） | `string`              | 必填      |
| retryLabel    | 重试按钮文案                                 | `string`              | —         |
| retryBusy     | 重试中时在按钮原位显示旋转加载点并保持宽度   | `boolean`             | `false`   |
| retryFailed   | 手动重试再次失败时触发一次瞬时 `Toast`       | `boolean`             | `false`   |
| retryDisabled | 禁用重试按钮                                 | `boolean`             | `false`   |
| onRetry       | 点击重试回调                                 | `() => void`          | —         |
| children      | 可选诊断详情；传入后标题行可点击折叠展开     | `ReactNode`           | —         |
| role          | 无障碍播报级别                               | `'alert' \| 'status'` | `'alert'` |
