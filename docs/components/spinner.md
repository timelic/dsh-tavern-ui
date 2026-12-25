---
title: Spinner 加载
order: 2
group:
  title: 状态反馈
  order: 6
---

# Spinner 加载

直接导出 SeekBuddy DSH 扩展 `Spinner`，提供行内小号与页面级中号两种规格，遵循 `prefers-reduced-motion` 偏好。需要附带状态语义的微缩进度点也可用 [StateDot](/components/statedot) 的 `ongoing` 状态。

## 尺寸与色阶

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <UI.Stack gap={20}>
      <UI.Inline>
        <UI.Spinner label="正在读取人物卡" />
        正在读取人物卡…
      </UI.Inline>
      <UI.Inline>
        <UI.Spinner size="md" tone="page" label="正在载入世界书" />
        正在载入世界书…
      </UI.Inline>
    </UI.Stack>
  )
}
```

## 卡片加载态

```tsx
import React from 'react'
import { Button, Card, Inline, Spinner, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  const [busy, setBusy] = React.useState(true)
  return (
    <Stack gap={12}>
      <Card padding="md">
        {busy ? (
          <Inline gap={10}>
            <Spinner label="正在同步预设" />
            <span style={{ color: 'var(--dsw-alias-label-secondary)' }}>正在同步远端预设列表…</span>
          </Inline>
        ) : (
          <span>已同步 3 套酒馆预设。</span>
        )}
      </Card>
      <div>
        <Button variant="outline" size="sm" onClick={() => setBusy(!busy)}>
          {busy ? '模拟加载完成' : '重新加载'}
        </Button>
      </div>
    </Stack>
  )
}
```

## API

| 参数  | 说明                                      | 类型                   | 默认值      |
| ----- | ----------------------------------------- | ---------------------- | ----------- |
| size  | 尺寸（`sm` 行内小号，`md` 页面级 2rem）   | `'sm' \| 'md'`         | `'sm'`      |
| tone  | 颜色策略（`inherit` 继承文字色，`page` 主文字色） | `'inherit' \| 'page'` | `'inherit'` |
| label | 读屏状态说明，传入后自动设置 `role="status"` | `string`            | —           |
