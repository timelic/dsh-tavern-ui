---
title: Stack 纵向排列
order: 1
group:
  title: 布局与分组
  order: 4
---

# Stack 纵向排列

按阅读顺序垂直排列子元素，统一间距节奏。

## 切换间距密度

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [compact, set] = React.useState(false)
  return (
    <UI.Stack gap={compact ? 4 : 16}>
      <UI.SettingRow title="紧凑排列">
        <UI.Switch label="紧凑排列" checked={compact} onChange={set} />
      </UI.SettingRow>
      {['本局预设', '人物卡', '世界书'].map((title) => (
        <UI.Card key={title} padding="sm">
          {title}
        </UI.Card>
      ))}
    </UI.Stack>
  )
}
```

## 面板组合

外层使用较大间距（`gap={20}`）区分模块，内部表单使用较小间距（`gap={8}`）保持紧凑。

```tsx
import React from 'react'
import { Alert, Button, Inline, PanelHeader, Stack } from '@dsh-tavern/ui'

export default () => (
  <Stack gap={20}>
    <PanelHeader title="导出存档" description="打包当前对话与绑定世界书" />
    <Stack gap={8}>
      <Alert>导出文件仅包含本局设定与文本记录，不含 API 密钥。</Alert>
      <Inline>
        <Button variant="primary" size="sm">
          导出 JSON
        </Button>
        <Button variant="outline" size="sm">
          取消
        </Button>
      </Inline>
    </Stack>
  </Stack>
)
```

## API

| 参数    | 说明                     | 类型                                          | 默认值 |
| ------- | ------------------------ | --------------------------------------------- | ------ |
| gap     | 纵向子元素间距（px）     | `0 \| 4 \| 8 \| 12 \| 16 \| 20 \| 24 \| 32`   | `12`   |
| padding | 容器内边距（px）         | `0 \| 4 \| 8 \| 12 \| 16 \| 20 \| 24 \| 32`   | `0`    |
| ...rest | 透传原生 `<div>` 与 `ref` | `HTMLAttributes<HTMLDivElement>`              | —      |
