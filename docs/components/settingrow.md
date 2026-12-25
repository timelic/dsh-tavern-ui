---
title: SettingRow 设置项
order: 5
group:
  title: 信息展示
  order: 5
---

# SettingRow 设置项

左侧说明影响范围，右侧放一个控件。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [enabled, toggle] = React.useState(true)
  return (
    <UI.SettingRow
      title="联网搜索"
      description={enabled ? '允许当前对话查询网络资料' : '关闭后仅使用本地内容'}
    >
      <UI.Switch label="联网搜索" checked={enabled} onChange={toggle} />
    </UI.SettingRow>
  )
}
```

## 参数

title 必填，description 和 children 默认空。
