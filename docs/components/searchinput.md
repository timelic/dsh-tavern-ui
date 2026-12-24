---
title: SearchInput 搜索框
order: 10
group:
  title: 酒馆组件
  order: 10
---

# SearchInput 搜索框

搜索只影响当前列表，可用系统清除按钮。

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return <UI.SearchInput label="搜索人物卡" />
}
```

## 参数

label 必填，默认同时用作 placeholder。支持 Input 的值和事件。
