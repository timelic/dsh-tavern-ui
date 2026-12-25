---
title: SegmentedControl 分段选择
order: 7
group:
  title: 表单输入
  order: 2
---

# SegmentedControl 分段选择

少量短标签切换同一视图。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [value, set] = React.useState('全部')
  return (
    <UI.Stack>
      <UI.SegmentedControl
        id={React.useId()}
        label="来源"
        value={value}
        onChange={set}
        options={['全部', '收藏'].map((label) => ({ label, value: label }))}
      />
      <UI.Card>
        <UI.Inline>
          林舟 · 夜航来信 <UI.Badge tone="info">已收藏</UI.Badge>
        </UI.Inline>
      </UI.Card>
      {value === '全部' && <UI.Card>许遥 · 雪山电台</UI.Card>}
    </UI.Stack>
  )
}
```

## 参数

id、label、value、options 和 onChange(value) 必填，disabled 默认 false。
