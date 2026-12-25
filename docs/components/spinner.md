---
title: Spinner 加载
order: 2
group:
  title: 状态反馈
  order: 6
---

# Spinner 加载

`Spinner` 用于显示加载状态，支持不同尺寸和无障碍标签。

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
        <UI.Spinner size="md" label="正在载入世界书" />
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
          <Inline gap={12}>
            <Spinner label="正在同步预设" />
            <span style={{ color: 'var(--dsh-ui-text-secondary)' }}>正在同步远端预设列表…</span>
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
