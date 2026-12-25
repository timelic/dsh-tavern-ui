---
title: ListItem 列表项
order: 2
group:
  title: 信息展示
  order: 5
---

# ListItem 列表项

整行触发一个动作，内部避免嵌套按钮。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [selected, pick] = React.useState('夜航来信')
  return (
    <UI.Stack gap={4}>
      {['夜航来信', '雪山电台', '雨巷书店'].map((name, index) => (
        <UI.ListItem
          key={name}
          title={name}
          description={['林舟 · 海岸', '许遥 · 旅行', '简宁 · 尚未导入'][index]}
          disabled={index === 2}
          aria-pressed={name === selected}
          onClick={() => pick(name)}
        >
          {name === selected && <UI.Icon name="check" label="已选" />}
        </UI.ListItem>
      ))}
    </UI.Stack>
  )
}
```

## 参数

title 必填，description 和 children 默认空。支持原生 button 属性，type 默认 button。
