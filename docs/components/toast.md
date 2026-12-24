---
title: Toast 轻提示
order: 4
group:
  title: 状态反馈
  order: 6
---

# Toast 轻提示

保存、复制或删除完成后，短暂显示结果。连续点击保存可重新计时。需要用户处理的问题用 [Alert](/components/alert) 保持可见。

```tsx
import React from 'react'
import { Button, Toast } from '@dsh-tavern/ui'

export default function Demo() {
  const [sequence, setSequence] = React.useState(0)
  return (
    <>
      <Button onClick={() => setSequence((n) => n + 1)}>保存设置</Button>
      {sequence > 0 && (
        <Toast key={sequence} text="设置已保存" tone="success" onDone={() => setSequence(0)} />
      )}
    </>
  )
}
```

## 参数

`text` 是提示内容。默认停留 3000 毫秒，可通过 `holdMs` 调整。淡出后调用 `onDone`，由调用方卸载提示。
