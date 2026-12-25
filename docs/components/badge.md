---
title: Badge 徽标
order: 3
group:
  title: 信息展示
  order: 5
---

# Badge 徽标

直接导出 DSH 原生 `Tag`（11px 胶囊只读徽章），共八种内置语义色调。若胶囊需要可点击切换，请使用导出的 DSH `Pill`。

## 八种语义色调

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  return (
    <UI.Stack>
      <UI.Inline>
        <UI.Badge>本局</UI.Badge>
        <UI.Badge tone="solid">当前预设</UI.Badge>
        <UI.Badge tone="neutral">海岸</UI.Badge>
        <UI.Badge tone="quiet">已归档</UI.Badge>
      </UI.Inline>
      <UI.Inline>
        <UI.Badge tone="success">已启用</UI.Badge>
        <UI.Badge tone="info">常驻</UI.Badge>
        <UI.Badge tone="warning">待配置</UI.Badge>
        <UI.Badge tone="danger">加载失败</UI.Badge>
      </UI.Inline>
    </UI.Stack>
  )
}
```

## 与设置行和标题搭配

```tsx
import React from 'react'
import { Badge, Inline, Section, SettingRow } from '@dsh-tavern/ui'

export default () => (
  <Section title="挂载状态">
    <SettingRow title="渡口手记" description="已随本局人物卡自动加载">
      <Badge tone="info">常驻</Badge>
      <Badge tone="neutral">5 条目</Badge>
    </SettingRow>
    <SettingRow title="备用模型" description="尚未配置密钥">
      <Inline gap={6}>
        <Badge tone="warning">待配置</Badge>
      </Inline>
    </SettingRow>
  </Section>
)
```

## API

| 参数     | 说明     | 类型                                                                                     | 默认值      |
| -------- | -------- | ---------------------------------------------------------------------------------------- | ----------- |
| tone     | 配色语义 | `'outline' \| 'solid' \| 'neutral' \| 'quiet' \| 'success' \| 'info' \| 'warning' \| 'danger'` | `'outline'` |
| children | 徽标内容 | `ReactNode`                                                                              | 必填        |
