---
title: Button 按钮
order: 1
group:
  title: 按钮与图标
  order: 1
---

# Button 按钮

每个操作区域只突出一个主要动作。

## 基础用法

```tsx
import React from 'react'
import { Button, Inline, Stack } from '@dsh-tavern/ui'

export default function Demo() {
  const [result, set] = React.useState('请选择操作')
  return (
    <Stack>
      <Inline>
        <Button variant="primary" onClick={() => set('开始游戏 · 进入开场')}>
          开始游戏
        </Button>
        <Button variant="outline" onClick={() => set('导入人物卡 · 示例不会读取本地文件')}>
          导入人物卡
        </Button>
        <Button variant="ghost" onClick={() => set('请选择操作')}>
          取消
        </Button>
      </Inline>
      <small role="status">{result}</small>
    </Stack>
  )
}
```

## 尺寸与图标

```tsx
import React from 'react'
import { Button, Icon, IconButton, Inline } from '@dsh-tavern/ui'

export default () => (
  <Inline>
    <Button variant="outline" icon={<Icon name="plus" />}>
      新建
    </Button>
    <Button variant="outline" size="sm">
      编辑
    </Button>
    <IconButton name="settings" label="设置" />
    <Button disabled>不可用</Button>
  </Inline>
)
```

## 提交反馈

<code src="../../demos/Save.tsx"></code>

## API

| 参数     | 取值                             | 默认  |
| -------- | -------------------------------- | ----- |
| variant  | primary、outline、ghost、toolbar | ghost |
| size     | sm、md                           | md    |
| icon     | ReactNode                        | 无    |
| loading  | boolean，展示加载状态并禁用点击  | false |
| disabled | boolean                          | false |
