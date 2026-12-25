---
title: Toast 轻提示
order: 4
group:
  title: 状态反馈
  order: 6
---

# Toast 轻提示

`Toast` 展示操作结果。使用 `onClose` 处理关闭，或使用 `TavernUIProvider` 和 `useToast` 管理短暂提示。

```tsx
import React from 'react'
import { Button, Stack, Toast } from '@dsh-tavern/ui'

export default function Demo() {
  const [visible, setVisible] = React.useState(false)
  return <Stack gap={8}>
    <Button onClick={() => setVisible(true)}>保存设置</Button>
    {visible && <Toast title="设置已保存" tone="success" onClose={() => setVisible(false)} />}
  </Stack>
}
```

`Toast` 支持 `title`、`description`、`tone`、`action` 和 `onClose`；`action` 是 React 节点。
