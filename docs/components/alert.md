---
title: Alert 提示
order: 1
group:
  title: 状态反馈
  order: 6
---

# Alert 提示

需要保留在页面上的反馈。短暂的操作结果可用 [Toast](/components/toast)。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <UI.Stack>
      <UI.Alert>设置仅在当前对话中生效。</UI.Alert>
      <UI.Alert tone="success">预设已保存。</UI.Alert>
      <UI.Alert tone="warning">切换人物卡后需要重新绑定世界书。</UI.Alert>
      <UI.Alert tone="error">保存失败，草稿仍在。请检查连接后重试。</UI.Alert>
    </UI.Stack>
  )
}
```

## 参数

`tone` 默认为 `info`。`success` 和 `warning` 使用温和的状态播报，`error` 使用 `alert` 角色。
