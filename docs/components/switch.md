---
title: Switch 开关
order: 6
group:
  title: 表单输入
  order: 2
---

# Switch 开关

直接导出 DSH 原生 36×20 开关，用于即时生效的布尔设置。一般放在 [SettingRow](/components/settingrow) 右侧，必须提供 `label`。

## 设置分组联动

```tsx
import React from 'react'
import * as UI from '@dsh-tavern/ui'

export default function Demo() {
  const [on, set] = React.useState(false)
  const [auto, remember] = React.useState(true)
  return (
    <UI.Section title="记忆">
      <UI.SettingRow title="启用记忆" description="仅影响本局对话">
        <UI.Switch label="启用记忆" checked={on} onChange={set} />
      </UI.SettingRow>
      <UI.SettingRow title="自动整理" description={on ? '回合结束时整理记忆' : '需先启用记忆'}>
        <UI.Switch label="自动整理" checked={auto} onChange={remember} disabled={!on} />
      </UI.SettingRow>
    </UI.Section>
  )
}
```

## 行内开关与状态对比

```tsx
import React from 'react'
import { Inline, Stack, Switch } from '@dsh-tavern/ui'

export default function Demo() {
  const [stream, setStream] = React.useState(true)
  return (
    <Stack gap={12}>
      <Inline gap={12}>
        <Switch label="流式输出" checked={stream} onChange={setStream} />
        <span>{stream ? '流式输出已开启' : '流式输出已关闭'}</span>
      </Inline>
      <Inline gap={16}>
        <Inline gap={8}>
          <Switch label="禁用关闭" checked={false} disabled onChange={() => {}} />
          <span>禁用（关）</span>
        </Inline>
        <Inline gap={8}>
          <Switch label="禁用开启" checked={true} disabled onChange={() => {}} />
          <span>禁用（开）</span>
        </Inline>
      </Inline>
    </Stack>
  )
}
```

## API

| 参数        | 说明                       | 类型                         | 默认值  |
| ----------- | -------------------------- | ---------------------------- | ------- |
| label       | 读屏名称（必填）           | `string`                     | 必填    |
| checked     | 是否开启                   | `boolean`                    | 必填    |
| onChange    | 开关变化回调               | `(checked: boolean) => void` | 必填    |
| disabled    | 禁用状态                   | `boolean`                    | `false` |
| describedBy | 关联说明元素的 `id`        | `string`                     | —       |
| autoFocus   | 挂载时自动聚焦             | `boolean`                    | `false` |
